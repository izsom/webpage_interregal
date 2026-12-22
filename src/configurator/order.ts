// Order/quote request: shared by the browser form and the server function.
import { site } from '../site';
import { calculate, catalog, decodeConfig, type Calculation, type Config } from './engine';

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
  delivery: 'pickup' | 'delivery';
  note: string;
  consent: boolean;
}

export interface OrderPayload {
  /** The configuration in URL query format (see engine/url.ts). */
  query: string;
  customer: Customer;
  /** Honeypot: must stay empty. */
  website?: string;
}

export interface ParsedOrder {
  config: Config;
  customer: Customer;
  calc: Calculation;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Validates untrusted input and re-calculates the price; never trust a client-side price. */
export function parseOrder(body: unknown): { ok: true; order: ParsedOrder } | { ok: false; errors: string[] } {
  const b = (body ?? {}) as Partial<Record<keyof OrderPayload, unknown>>;
  const c = (b.customer ?? {}) as Partial<Record<keyof Customer, unknown>>;
  const errors: string[] = [];

  if (str(b.website, 200)) errors.push('spam');
  const config = decodeConfig(str(b.query, 2000));
  if (!config) errors.push('Érvénytelen polckonfiguráció.');

  const customer: Customer = {
    name: str(c.name, 120),
    email: str(c.email, 200),
    phone: str(c.phone, 40),
    address: str(c.address, 300),
    delivery: c.delivery === 'delivery' ? 'delivery' : 'pickup',
    note: str(c.note, 2000),
    consent: c.consent === true,
  };
  if (!customer.name) errors.push('A név megadása kötelező.');
  if (!EMAIL_RE.test(customer.email)) errors.push('Érvényes e-mail címet adjon meg.');
  if (customer.phone.replace(/\D/g, '').length < 6) errors.push('Érvényes telefonszámot adjon meg.');
  if (customer.delivery === 'delivery' && !customer.address) errors.push('Házhoz szállításhoz adja meg a címet.');
  if (!customer.consent) errors.push('Az adatkezelési tájékoztató elfogadása kötelező.');

  if (!config || errors.length) return { ok: false, errors };
  const calc = calculate(config, catalog);
  if (!calc.ok) return { ok: false, errors: calc.issues.filter((i) => i.level === 'error').map((i) => i.message) };
  return { ok: true, order: { config, customer, calc } };
}

export const huf = (n: number) => `${new Intl.NumberFormat('hu-HU').format(n)} Ft`;

export function configSummary(config: Config): string {
  const bays = config.bays
    .map((b, i) => `  ${i + 1}. mező: ${b.length} mm, ${b.levels} polcszint, ${b.load}`)
    .join('\n');
  return [
    `Fal szélessége: ${config.wallWidth} mm`,
    `Magasság: ${config.height} mm, mélység: ${config.depth} mm`,
    `Falhoz rögzítés: ${config.wallAnchors ? 'igen' : 'nem'}`,
    'Mezők:',
    bays,
  ].join('\n');
}

export function partsText(calc: Calculation): string {
  const lines = calc.lines.map((l) => `  ${l.qty} db  ${l.name}  [${l.sku}]  ${huf(l.totalNet)} + ÁFA`);
  return [
    'Alkatrészlista:',
    ...lines,
    '',
    `Nettó: ${huf(calc.totals.net)}`,
    `ÁFA (27%): ${huf(calc.totals.vat)}`,
    `Bruttó: ${huf(calc.totals.gross)}`,
  ].join('\n');
}

export function orderEmails(order: ParsedOrder, link: string) {
  const { customer, config, calc } = order;
  const delivery = customer.delivery === 'delivery' ? `Házhoz szállítás: ${customer.address}` : 'Személyes átvétel';
  const body = [configSummary(config), '', partsText(calc), '', `Konfiguráció: ${link}`].join('\n');
  const placeholderNote = catalog.placeholder ? '\n\n[FIGYELEM: az árak még tesztadatok!]' : '';

  return {
    internal: {
      subject: `Polckalkulátor ajánlatkérés – ${customer.name} – ${huf(calc.totals.gross)}`,
      text:
        `Új ajánlatkérés a polckalkulátorból.\n\n` +
        `Név: ${customer.name}\nE-mail: ${customer.email}\nTelefon: ${customer.phone}\n${delivery}\n` +
        `Megjegyzés: ${customer.note || '–'}\n\n${body}${placeholderNote}`,
    },
    customer: {
      subject: 'Ajánlatkérését megkaptuk – InterRegal polckalkulátor',
      text:
        `Kedves ${customer.name}!\n\n` +
        `Köszönjük ajánlatkérését. Munkatársunk hamarosan felveszi Önnel a kapcsolatot a ` +
        `pontos árral, a szállítási díjjal és a rendelkezésre állással.\n\n` +
        `Az alábbi ár tájékoztató jellegű, nem minősül ajánlatnak.\n\n${body}\n\n` +
        `${site.name}\n${site.phone}\n${site.email}`,
    },
  };
}
