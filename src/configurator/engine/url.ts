import type { Config } from './types';

// Compact, human-readable query string, e.g.
// ?w=3000&h=2000&d=400&b=1200-5-S2_900-5-S2&a=1

export function encodeConfig(config: Config): string {
  const p = new URLSearchParams({
    w: String(config.wallWidth),
    h: String(config.height),
    d: String(config.depth),
    b: config.bays.map((b) => `${b.length}-${b.levels}-${b.load}`).join('_'),
    a: config.wallAnchors ? '1' : '0',
  });
  return p.toString();
}

const int = (v: string | null) => (v !== null && /^\d{1,5}$/.test(v) ? Number(v) : NaN);

/** Returns null for anything malformed; semantic checks are left to validate(). */
export function decodeConfig(search: string): Config | null {
  const p = new URLSearchParams(search);
  const wallWidth = int(p.get('w'));
  const height = int(p.get('h'));
  const depth = int(p.get('d'));
  const rawBays = p.get('b');
  if ([wallWidth, height, depth].some(Number.isNaN) || !rawBays) return null;

  const bays = [];
  for (const chunk of rawBays.split('_')) {
    const [length, levels, load] = chunk.split('-');
    const l = int(length);
    const lv = int(levels);
    if (Number.isNaN(l) || Number.isNaN(lv) || !load || !/^[A-Za-z0-9]{1,8}$/.test(load)) return null;
    bays.push({ length: l, levels: lv, load });
  }
  return { wallWidth, height, depth, bays, wallAnchors: p.get('a') === '1' };
}
