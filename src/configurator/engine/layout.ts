import type { BayConfig, Catalog, Config, Layout } from './types';

/** Widths within this distance of the best fit count as equally good; fewer bays wins among them. */
const FIT_TOLERANCE_MM = 100;

export function rowWidth(lengths: number[], catalog: Catalog): number {
  if (lengths.length === 0) return 0;
  return lengths.reduce((s, l) => s + l, 0) + (lengths.length + 1) * catalog.uprightWidthMm;
}

/**
 * Split a wall into bays: fill as much of the wall as possible, then prefer fewer bays and fewer
 * different shelf lengths. Returns shelf lengths, longest first ([] if nothing fits).
 */
export function fitWall(wallWidth: number, catalog: Catalog): number[] {
  const lens = [...catalog.lengths].sort((a, b) => b - a);
  const candidates: { lengths: number[]; used: number }[] = [];

  const walk = (start: number, acc: number[]) => {
    if (acc.length > 0) {
      const used = rowWidth(acc, catalog);
      if (used > wallWidth) return;
      candidates.push({ lengths: [...acc], used });
    }
    if (acc.length >= catalog.rules.maxBays) return;
    for (let i = start; i < lens.length; i++) {
      acc.push(lens[i]);
      walk(i, acc);
      acc.pop();
    }
  };
  walk(0, []);

  if (candidates.length === 0) return [];
  const best = Math.max(...candidates.map((c) => c.used));
  const distinct = (ls: number[]) => new Set(ls).size;
  // lengths are sorted longest first, so first − last is the spread
  const spread = (ls: number[]) => ls[0] - ls[ls.length - 1];
  const pick = candidates
    .filter((c) => c.used >= best - FIT_TOLERANCE_MM)
    .sort(
      (a, b) =>
        a.lengths.length - b.lengths.length ||
        distinct(a.lengths) - distinct(b.lengths) ||
        b.used - a.used ||
        spread(a.lengths) - spread(b.lengths),
    )[0];
  return pick.lengths;
}

/** Usable height between bottom and top shelf, in whole hole-pitch steps. */
function spanPitches(height: number, catalog: Catalog): number {
  return Math.floor((height - catalog.topClearanceMm - catalog.bottomShelfMm) / catalog.pitchMm);
}

export function maxLevels(height: number, catalog: Catalog): number {
  // Snapped gaps differ by at most one pitch, so the smallest gap is floor(span / gaps).
  const minGapPitches = Math.ceil(catalog.minShelfGapMm / catalog.pitchMm);
  return Math.max(2, Math.floor(spanPitches(height, catalog) / minGapPitches) + 1);
}

export function defaultLevels(height: number, catalog: Catalog): number {
  return Math.min(maxLevels(height, catalog), Math.max(2, Math.round(height / 400)));
}

/** Evenly spaced shelves from the bottom shelf to the top, snapped to the upright hole pitch. */
export function shelfPositions(height: number, levels: number, catalog: Catalog): number[] {
  const { bottomShelfMm: bottom, pitchMm: pitch } = catalog;
  const span = spanPitches(height, catalog);
  if (levels <= 1) return [bottom];
  return Array.from(
    { length: levels },
    (_, i) => bottom + Math.round((i * span) / (levels - 1)) * pitch,
  );
}

export interface WallInput {
  wallWidth: number;
  height: number;
  depth: number;
  levels: number;
  load: string;
}

/** Step 1 of the configurator: turn the available space into a complete proposal. */
export function proposeConfig(input: WallInput, catalog: Catalog): Config {
  const bays: BayConfig[] = fitWall(input.wallWidth, catalog).map((length) => ({
    length,
    levels: input.levels,
    load: input.load,
  }));
  return {
    wallWidth: input.wallWidth,
    height: input.height,
    depth: input.depth,
    bays,
    wallAnchors: input.height / input.depth > catalog.rules.anchorRatio,
  };
}

export function buildLayout(config: Config, catalog: Catalog): Layout {
  const uw = catalog.uprightWidthMm;
  const uprightX: number[] = [];
  let x = 0;
  const bays = config.bays.map((bay) => {
    uprightX.push(x);
    const left = x + uw;
    x = left + bay.length;
    return { ...bay, x: left, shelfY: shelfPositions(config.height, bay.levels, catalog) };
  });
  if (bays.length > 0) uprightX.push(x);
  return {
    wallWidth: config.wallWidth,
    height: config.height,
    depth: config.depth,
    uprightWidth: uw,
    totalWidth: rowWidth(config.bays.map((b) => b.length), catalog),
    uprightX,
    bays,
    wallAnchors: config.wallAnchors,
  };
}
