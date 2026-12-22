import type { BomLine, Catalog, Config, Part, PartType, Totals } from './types';

type Match = Partial<Pick<Part, 'height' | 'length' | 'depth' | 'load'>>;

export function findPart(catalog: Catalog, type: PartType, match: Match = {}): Part | undefined {
  return catalog.parts.find(
    (p) =>
      p.type === type &&
      (Object.keys(match) as (keyof Match)[]).every((k) => p[k] === match[k]),
  );
}

export interface Bom {
  lines: BomLine[];
  /** Human-readable descriptions of parts the catalog does not contain. */
  missing: string[];
}

/** Parts list for a row of bays. Neighbouring bays share uprights: n bays need 2·(n+1) uprights. */
export function buildBom(config: Config, catalog: Catalog): Bom {
  const qty = new Map<string, { part: Part; qty: number }>();
  const missing: string[] = [];
  const add = (type: PartType, match: Match, n: number, label: string) => {
    if (n <= 0) return;
    const part = findPart(catalog, type, match);
    if (!part) {
      missing.push(label);
      return;
    }
    const entry = qty.get(part.sku) ?? { part, qty: 0 };
    entry.qty += n;
    qty.set(part.sku, entry);
  };

  const n = config.bays.length;
  if (n === 0) return { lines: [], missing };

  const uprights = 2 * (n + 1);
  add('upright', { height: config.height }, uprights, `oszlop ${config.height} mm`);
  add('foot', {}, uprights, 'talplemez');

  let shelves = 0;
  for (const bay of config.bays) {
    add(
      'shelf',
      { length: bay.length, depth: config.depth, load: bay.load },
      bay.levels,
      `polc ${bay.length}×${config.depth} mm (${bay.load})`,
    );
    shelves += bay.levels;
  }
  add('clip', {}, shelves * catalog.rules.clipsPerShelf, 'polctartó klipsz');

  // Bracing goes into every k-th bay (0, k, 2k, …) and matches that bay's length.
  for (let i = 0; i < n; i += catalog.rules.bracingEveryBays) {
    const length = config.bays[i].length;
    add('bracing', { length }, 1, `merevítő ${length} mm`);
  }

  if (config.wallAnchors) add('anchor', {}, n + 1, 'falhoz rögzítő készlet');

  const lines = [...qty.values()].map(({ part, qty }) => ({
    sku: part.sku,
    name: part.name,
    qty,
    unitNet: part.netPrice,
    totalNet: part.netPrice * qty,
  }));
  return { lines, missing };
}

/** HUF has no minor unit in practice: VAT is rounded once on the total. */
export function totals(lines: BomLine[], catalog: Catalog): Totals {
  const net = lines.reduce((s, l) => s + l.totalNet, 0);
  const vat = Math.round(net * catalog.vatRate);
  return { net, vat, gross: net + vat, currency: catalog.currency };
}
