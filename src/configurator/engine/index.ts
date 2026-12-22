import catalogJson from '../catalog/catalog.generated.json';
import { buildBom, totals } from './bom';
import { buildLayout } from './layout';
import type { Catalog, Config } from './types';
import { validate } from './validate';

export const catalog = catalogJson as Catalog;

/** Everything the UI and the order function need, computed from one config. */
export function calculate(config: Config, cat: Catalog = catalog) {
  const layout = buildLayout(config, cat);
  const bom = buildBom(config, cat);
  const issues = validate(config, cat, bom.missing);
  return {
    layout,
    lines: bom.lines,
    totals: totals(bom.lines, cat),
    issues,
    ok: !issues.some((i) => i.level === 'error'),
  };
}

export type Calculation = ReturnType<typeof calculate>;

export * from './types';
export * from './layout';
export * from './bom';
export * from './validate';
export * from './url';
