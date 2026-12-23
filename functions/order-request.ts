// POST /api/order-request – receives a configurator order request and emails it.
// Standard Request/Response handler (Netlify Functions v2; portable to Vercel/Cloudflare).
//
// Env: RESEND_API_KEY, ORDER_EMAIL_TO (InterRegal inbox), ORDER_EMAIL_FROM (verified sender),
//      SITE_URL (optional, for the configuration link).
import { encodeConfig } from '../src/configurator/engine';
import { orderEmails, parseOrder } from '../src/configurator/order';

export const config = { path: '/api/order-request' };

export interface Email {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
}
export type SendEmail = (email: Email) => Promise<void>;

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export function createHandler(send: SendEmail, opts: { to: string; siteUrl: string }) {
  return async (req: Request): Promise<Response> => {
    if (req.method !== 'POST') return json(405, { ok: false, errors: ['Method not allowed'] });

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json(400, { ok: false, errors: ['Érvénytelen kérés.'] });
    }

    const parsed = parseOrder(body);
    if (!parsed.ok) {
      // Pretend success to bots that fill the honeypot.
      if (parsed.errors.includes('spam')) return json(200, { ok: true });
      return json(400, parsed);
    }

    const { order } = parsed;
    const link = `${opts.siteUrl}/polckalkulator?${encodeConfig(order.config)}`;
    const mails = orderEmails(order, link);
    try {
      await send({ to: opts.to, replyTo: order.customer.email, ...mails.internal });
      await send({ to: order.customer.email, ...mails.customer });
    } catch (e) {
      console.error('order-request: email failed', e);
      return json(502, { ok: false, errors: ['Az üzenet küldése nem sikerült. Kérjük, hívjon minket.'] });
    }
    return json(200, { ok: true, gross: order.calc.totals.gross });
  };
}

export function resendSender(apiKey: string, from: string): SendEmail {
  return async ({ to, replyTo, subject, text }) => {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  };
}

export default async function handler(req: Request): Promise<Response> {
  const { RESEND_API_KEY, ORDER_EMAIL_TO, ORDER_EMAIL_FROM, SITE_URL } = process.env;
  if (!RESEND_API_KEY || !ORDER_EMAIL_TO || !ORDER_EMAIL_FROM) {
    console.error('order-request: email env vars missing');
    return json(500, { ok: false, errors: ['Az ajánlatkérés jelenleg nem elérhető. Kérjük, hívjon minket.'] });
  }
  return createHandler(resendSender(RESEND_API_KEY, ORDER_EMAIL_FROM), {
    to: ORDER_EMAIL_TO,
    siteUrl: SITE_URL ?? 'https://www.interregal.hu',
  })(req);
}
