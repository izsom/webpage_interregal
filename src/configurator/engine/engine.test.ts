import { describe, expect, it } from 'vitest';
import {
  buildBom,
  buildLayout,
  calculate,
  catalog,
  decodeConfig,
  encodeConfig,
  fitWall,
  maxLevels,
  proposeConfig,
  rowWidth,
  shelfPositions,
  totals,
  type Config,
} from './index';

const base: Config = {
  wallWidth: 3000,
  height: 2000,
  depth: 400,
  bays: [
    { length: 1000, levels: 5, load: 'S2' },
    { length: 900, levels: 5, load: 'S2' },
    { length: 900, levels: 4, load: 'S1' },
  ],
  wallAnchors: false,
};

describe('fitWall', () => {
  it('returns nothing when the wall is narrower than the smallest bay', () => {
    expect(fitWall(700, catalog)).toEqual([]);
  });

  it('fits a single bay exactly (shelf + two uprights)', () => {
    expect(fitWall(820, catalog)).toEqual([750]);
    expect(fitWall(1370, catalog)).toEqual([1300]);
  });

  it('prefers few, similar bays close to the full wall width', () => {
    const lengths = fitWall(3000, catalog);
    expect(lengths).toEqual([1000, 900, 900]);
    expect(rowWidth(lengths, catalog)).toBeLessThanOrEqual(3000);
  });

  it('never exceeds the wall or the bay limit on long walls', () => {
    for (const w of [4500, 7000, 20000]) {
      const lengths = fitWall(w, catalog);
      expect(rowWidth(lengths, catalog)).toBeLessThanOrEqual(w);
      expect(lengths.length).toBeLessThanOrEqual(catalog.rules.maxBays);
    }
  });
});

describe('shelfPositions', () => {
  it('starts at the bottom shelf, snaps to the hole pitch and stays below the top', () => {
    const ys = shelfPositions(2000, 5, catalog);
    expect(ys).toHaveLength(5);
    expect(ys[0]).toBe(catalog.bottomShelfMm);
    expect(ys.at(-1)).toBeLessThanOrEqual(2000 - catalog.topClearanceMm);
    for (const y of ys) expect((y - catalog.bottomShelfMm) % catalog.pitchMm).toBe(0);
    for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(catalog.minShelfGapMm);
  });

  it('keeps the gap at the maximum level count', () => {
    const ys = shelfPositions(1500, maxLevels(1500, catalog), catalog);
    for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(catalog.minShelfGapMm);
  });
});

describe('buildLayout', () => {
  it('places shared uprights between bays', () => {
    const layout = buildLayout(base, catalog);
    expect(layout.uprightX).toEqual([0, 1035, 1970, 2905]);
    expect(layout.totalWidth).toBe(2940);
    expect(layout.bays.map((b) => b.x)).toEqual([35, 1070, 2005]);
  });
});

describe('buildBom', () => {
  const qty = (cfg: Config, sku: string) => buildBom(cfg, catalog).lines.find((l) => l.sku === sku)?.qty;

  it('shares uprights: n bays need 2·(n+1) uprights and feet', () => {
    expect(qty(base, 'PH-UP-2000')).toBe(8);
    expect(qty(base, 'PH-FT')).toBe(8);
  });

  it('counts shelves per size and load class, plus clips', () => {
    expect(qty(base, 'PH-SH-1000x400-S2')).toBe(5);
    expect(qty(base, 'PH-SH-900x400-S2')).toBe(5);
    expect(qty(base, 'PH-SH-900x400-S1')).toBe(4);
    expect(qty(base, 'PH-CL')).toBe(14 * catalog.rules.clipsPerShelf);
  });

  it('adds bracing every k-th bay and anchors only when requested', () => {
    expect(qty(base, 'PH-BR-1000')).toBe(1);
    expect(qty(base, 'PH-BR-900')).toBe(1);
    expect(qty(base, 'PH-AN')).toBeUndefined();
    expect(qty({ ...base, wallAnchors: true }, 'PH-AN')).toBe(4);
  });

  it('reports parts missing from the catalog', () => {
    const { missing } = buildBom({ ...base, height: 9999 }, catalog);
    expect(missing).toContain('oszlop 9999 mm');
  });
});

describe('totals', () => {
  it('rounds VAT once on the total', () => {
    const t = totals(
      [{ sku: 'x', name: 'x', qty: 3, unitNet: 333, totalNet: 999 }],
      catalog,
    );
    expect(t).toEqual({ net: 999, vat: 270, gross: 1269, currency: 'HUF' });
  });
});

describe('calculate / validate', () => {
  it('accepts a proposal for a normal garage wall', () => {
    const cfg = proposeConfig({ wallWidth: 3000, height: 2000, depth: 400, levels: 5, load: 'S2' }, catalog);
    const result = calculate(cfg);
    expect(result.ok).toBe(true);
    expect(result.totals.gross).toBeGreaterThan(0);
  });

  it('turns on wall anchors for tall, shallow shelves', () => {
    const cfg = proposeConfig({ wallWidth: 2000, height: 2500, depth: 300, levels: 6, load: 'S1' }, catalog);
    expect(cfg.wallAnchors).toBe(true);
    const codes = calculate({ ...cfg, wallAnchors: false }).issues.map((i) => i.code);
    expect(codes).toContain('anchor');
  });

  it('flags invalid input as errors', () => {
    const codes = (cfg: Config) => calculate(cfg).issues.map((i) => i.code);
    expect(codes({ ...base, bays: [] })).toContain('no-bays');
    expect(codes({ ...base, bays: [{ length: 900, levels: 30, load: 'S1' }] })).toContain('levels');
    expect(codes({ ...base, bays: [{ length: 901, levels: 4, load: 'S1' }] })).toContain('length');
    expect(codes({ ...base, wallWidth: 2000 })).toContain('too-wide');
    expect(calculate({ ...base, depth: 450 }).ok).toBe(false);
  });
});

describe('url state', () => {
  it('round-trips a config', () => {
    expect(decodeConfig(encodeConfig(base))).toEqual(base);
    expect(decodeConfig('?' + encodeConfig({ ...base, wallAnchors: true }))).toEqual({ ...base, wallAnchors: true });
  });

  it('rejects malformed input', () => {
    expect(decodeConfig('')).toBeNull();
    expect(decodeConfig('w=3000&h=2000&d=400&b=abc')).toBeNull();
    expect(decodeConfig('w=3000&h=2000&d=400&b=900-5-<script>')).toBeNull();
  });
});
