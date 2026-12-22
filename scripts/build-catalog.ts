// Converts the article list (CSV) + settings into the JSON the configurator imports.
// Runs automatically before dev/build/test/check (npm "pre" hooks); fails on any data error.
import { readFileSync, writeFileSync } from 'node:fs';
import { buildCatalog, parseCsv } from '../src/configurator/catalog/csv.ts';
import type { CatalogSettings } from '../src/configurator/engine/types.ts';

const dir = new URL('../src/configurator/catalog/', import.meta.url);
const csvFile = new URL('articles.csv', dir);
const settings = JSON.parse(readFileSync(new URL('settings.json', dir), 'utf8')) as CatalogSettings;

const { catalog, errors, warnings } = buildCatalog(parseCsv(readFileSync(csvFile, 'utf8')), settings);

for (const w of warnings) console.warn(`catalog warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`catalog error: ${e}`);
  console.error(`\n${errors.length} error(s) in ${csvFile.pathname} – fix them and run "npm run catalog" again.`);
  process.exit(1);
}

writeFileSync(new URL('catalog.generated.json', dir), JSON.stringify(catalog, null, 1) + '\n');
console.log(
  `catalog: ${catalog.parts.length} articles · heights ${catalog.heights.join('/')} · ` +
    `lengths ${catalog.lengths.join('/')} · depths ${catalog.depths.join('/')} · ` +
    `load classes ${catalog.loadClasses.map((l) => l.id).join('/')}` +
    (catalog.placeholder ? ' · PLACEHOLDER prices' : ''),
);
