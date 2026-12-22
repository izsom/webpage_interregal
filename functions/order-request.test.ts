import { describe, expect, it } from 'vitest';
import { catalog, encodeConfig, proposeConfig } from '../src/configurator/engine';
import { createHandler, type Email } from './order-request';

const query = encodeConfig(
  proposeConfig({ wallWidth: 3000, height: 2000, depth: 400, levels: 5, load: 'S2' }, catalog),
);
const customer = {
  name: 'Teszt Elek',
  email: 'teszt@example.com',
  phone: '+36 30 123 4567',
  address: '',
  delivery: 'pickup',
  note: '',
  consent: true,
};

function setup() {
  const sent: Email[] = [];
  const handler = createHandler(async (e) => void sent.push(e), {
    to: 'shop@example.com',
    siteUrl: 'https://test.local',
  });
  const post = (body: unknown) =>
    handler(new Request('https://test.local/api/order-request', { method: 'POST', body: JSON.stringify(body) }));
  return { sent, post };
}

describe('order-request function', () => {
  it('sends the internal mail and the customer confirmation', async () => {
    const { sent, post } = setup();
    const res = await post({ query, customer });
    expect(res.status).toBe(200);
    expect(sent.map((e) => e.to)).toEqual(['shop@example.com', 'teszt@example.com']);
    expect(sent[0].replyTo).toBe('teszt@example.com');
    expect(sent[0].text).toContain('Bruttó:');
    expect(sent[0].text).toContain(`https://test.local/polckalkulator?${query}`);
  });

  it('recalculates the price server-side', async () => {
    const { post } = setup();
    const body = await (await post({ query, customer, gross: 1 })).json();
    expect(body.gross).toBeGreaterThan(1);
  });

  it('rejects missing consent, bad email and invalid configs', async () => {
    const { sent, post } = setup();
    expect((await post({ query, customer: { ...customer, consent: false } })).status).toBe(400);
    expect((await post({ query, customer: { ...customer, email: 'nope' } })).status).toBe(400);
    expect((await post({ query: query.replace('d=400', 'd=450'), customer })).status).toBe(400);
    expect((await post({ query: 'garbage', customer })).status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  it('silently drops honeypot submissions', async () => {
    const { sent, post } = setup();
    expect((await post({ query, customer, website: 'http://spam' })).status).toBe(200);
    expect(sent).toHaveLength(0);
  });
});
