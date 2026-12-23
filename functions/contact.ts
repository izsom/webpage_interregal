// POST /api/contact – general contact / quote form (ContactBlock.astro). Same env vars as order-request.
import { json, resendSender, type SendEmail } from './order-request';

export const config = { path: '/api/contact' };

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseContact(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  if (str(b.website, 200)) return { ok: false as const, errors: ['spam'] };
  const msg = {
    kind: b.kind === 'privat' ? 'Magánszemély' : 'Céges',
    name: str(b.name, 120),
    company: str(b.company, 160),
    email: str(b.email, 200),
    phone: str(b.phone, 40),
    product: str(b.product, 120),
    message: str(b.message, 5000),
  };
  const errors: string[] = [];
  if (!msg.name) errors.push('Adja meg a nevét.');
  if (!EMAIL.test(msg.email)) errors.push('Adjon meg érvényes e-mail címet.');
  if (!msg.message) errors.push('Írja le röviden, miben segíthetünk.');
  if (b.consent !== true) errors.push('Az adatkezelési hozzájárulás szükséges.');
  return errors.length ? { ok: false as const, errors } : { ok: true as const, msg };
}

export function createContactHandler(send: SendEmail, to: string) {
  return async (req: Request): Promise<Response> => {
    if (req.method !== 'POST') return json(405, { ok: false, errors: ['Method not allowed'] });
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json(400, { ok: false, errors: ['Érvénytelen kérés.'] });
    }
    const parsed = parseContact(body);
    if (!parsed.ok) return parsed.errors.includes('spam') ? json(200, { ok: true }) : json(400, parsed);
    const m = parsed.msg;
    const text = [
      `${m.kind} érdeklődő: ${m.name}${m.company ? ` (${m.company})` : ''}`,
      `E-mail: ${m.email}`,
      `Telefon: ${m.phone || '–'}`,
      m.product && `Termék: ${m.product}`,
      '',
      m.message,
    ]
      .filter((l) => l !== '')
      .join('\n');
    try {
      await send({ to, replyTo: m.email, subject: `Weboldal – ${m.kind.toLowerCase()} érdeklődés – ${m.name}`, text });
    } catch (e) {
      console.error('contact: email failed', e);
      return json(502, { ok: false, errors: ['Az üzenetet nem sikerült elküldeni.'] });
    }
    return json(200, { ok: true });
  };
}

export default async function handler(req: Request): Promise<Response> {
  const { RESEND_API_KEY, ORDER_EMAIL_TO, ORDER_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !ORDER_EMAIL_TO || !ORDER_EMAIL_FROM) {
    console.error('contact: email env vars missing');
    return json(500, { ok: false, errors: ['Az üzenetküldés jelenleg nem elérhető.'] });
  }
  return createContactHandler(resendSender(RESEND_API_KEY, ORDER_EMAIL_FROM), ORDER_EMAIL_TO)(req);
}
