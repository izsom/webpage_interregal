import { describe, expect, it } from 'vitest';
import { createContactHandler } from './contact';
import type { Email } from './order-request';

const valid = { kind: 'privat', name: 'Teszt Elek', email: 'teszt@example.com', message: 'Garázspolc kellene.', consent: true };

function setup() {
  const sent: Email[] = [];
  const handler = createContactHandler(async (e) => void sent.push(e), 'info@example.com');
  const post = (body: unknown) =>
    handler(new Request('https://test.local/api/contact', { method: 'POST', body: JSON.stringify(body) }));
  return { sent, post };
}

describe('contact function', () => {
  it('emails a valid message with reply-to set', async () => {
    const { sent, post } = setup();
    const res = await post({ ...valid, product: 'Polcos állványok' });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ to: 'info@example.com', replyTo: 'teszt@example.com' });
    expect(sent[0].text).toContain('Magánszemély érdeklődő: Teszt Elek');
    expect(sent[0].text).toContain('Termék: Polcos állványok');
  });

  it('rejects missing fields and missing consent', async () => {
    const { sent, post } = setup();
    const res = await post({ name: '', email: 'x', message: '', consent: false });
    expect(res.status).toBe(400);
    expect((await res.json()).errors).toHaveLength(4);
    expect(sent).toHaveLength(0);
  });

  it('silently drops honeypot submissions', async () => {
    const { sent, post } = setup();
    const res = await post({ ...valid, website: 'spam.example' });
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(0);
  });
});
