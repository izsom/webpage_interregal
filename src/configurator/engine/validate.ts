import { maxLevels, rowWidth } from './layout';
import type { Catalog, Config, Issue } from './types';

export function validate(config: Config, catalog: Catalog, missing: string[] = []): Issue[] {
  const issues: Issue[] = [];
  const err = (code: string, message: string, bay?: number) =>
    issues.push({ level: 'error', code, message, bay });
  const warn = (code: string, message: string, bay?: number) =>
    issues.push({ level: 'warning', code, message, bay });

  if (!catalog.heights.includes(config.height)) err('height', `Nem elérhető magasság: ${config.height} mm.`);
  if (!catalog.depths.includes(config.depth)) err('depth', `Nem elérhető mélység: ${config.depth} mm.`);

  const n = config.bays.length;
  if (n === 0) {
    err('no-bays', 'A megadott falszélességbe nem fér el polc. Adjon meg nagyobb szélességet.');
  }
  if (n > catalog.rules.maxBays) {
    err('too-many-bays', `Legfeljebb ${catalog.rules.maxBays} mező tervezhető egy sorba.`);
  }

  const maxLv = maxLevels(config.height, catalog);
  config.bays.forEach((bay, i) => {
    if (!catalog.lengths.includes(bay.length)) err('length', `Nem elérhető polchossz: ${bay.length} mm.`, i);
    if (!catalog.loadClasses.some((l) => l.id === bay.load)) err('load', `Ismeretlen teherbírási osztály: ${bay.load}.`, i);
    if (bay.levels < 2 || bay.levels > maxLv) {
      err('levels', `A polcszintek száma ${config.height} mm magasságnál 2 és ${maxLv} között lehet.`, i);
    }
  });

  const width = rowWidth(config.bays.map((b) => b.length), catalog);
  if (n > 0 && width > config.wallWidth) {
    warn('too-wide', `A polcsor (${width} mm) szélesebb, mint a megadott fal (${config.wallWidth} mm).`);
  }

  if (config.height / config.depth > catalog.rules.anchorRatio && !config.wallAnchors) {
    warn(
      'anchor',
      'Ennél a magasság/mélység aránynál a polc falhoz rögzítése erősen ajánlott a felborulás ellen.',
    );
  }

  for (const m of missing) err('missing-part', `Hiányzó alkatrész az árlistában: ${m}.`);
  return issues;
}
