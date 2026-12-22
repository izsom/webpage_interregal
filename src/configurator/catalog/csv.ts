// Article list as CSV (one article per row) → Catalog.
// Runs at build time (scripts/build-catalog.ts) and in tests; no dependencies, Node type-strippable.
import type { Catalog, CatalogSettings, LoadClass, Part, PartType } from '../engine/types';

export interface CsvRow {
  /** 1-based line number in the file, for error messages. */
  line: number;
  values: Record<string, string>;
}

export interface ParsedCsv {
  header: string[];
  rows: CsvRow[];
  errors: string[];
}

/** Picks `;` (Hungarian Excel) or `,` (Google Sheets) by counting them in the first content line. */
function detectDelimiter(text: string): string {
  const first = text.split('\n').find((l) => l.trim() !== '' && !l.startsWith('#')) ?? '';
  const count = (ch: string) => first.split(ch).length - 1;
  return count(',') > count(';') ? ',' : ';';
}

/** RFC 4180-style parser: quoted fields ("" escapes), CRLF/LF, BOM, `#` comment lines, blank lines. */
export function parseCsv(input: string): ParsedCsv {
  const text = input.replace(/^﻿/, '');
  const delim = detectDelimiter(text);
  const records: { fields: string[]; line: number }[] = [];
  const errors: string[] = [];

  let fields: string[] = [];
  let field = '';
  let inQuotes = false;
  let line = 1;
  let recLine = 1;
  const atRecordStart = () => fields.length === 0 && field === '';
  const endRecord = () => {
    fields.push(field);
    if (fields.some((f) => f.trim() !== '')) records.push({ fields: fields.map((f) => f.trim()), line: recLine });
    fields = [];
    field = '';
  };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else {
        if (c === '\n') line++;
        field += c;
      }
    } else if (c === '"' && field.trim() === '') {
      field = '';
      inQuotes = true;
    } else if (c === delim) {
      fields.push(field);
      field = '';
    } else if (c === '\n') {
      endRecord();
      line++;
      recLine = line;
    } else if (c === '\r') {
      // ignore, LF ends the record
    } else if (c === '#' && atRecordStart()) {
      while (i + 1 < text.length && text[i + 1] !== '\n') i++;
    } else {
      field += c;
    }
  }
  if (inQuotes) errors.push(`Line ${recLine}: unterminated quoted field.`);
  endRecord();

  const [head, ...body] = records;
  const header = (head?.fields ?? []).map((h) => h.toLowerCase());
  const rows = body.map(({ fields: f, line: l }) => ({
    line: l,
    values: Object.fromEntries(header.map((h, i) => [h, f[i] ?? ''])),
  }));
  return { header, rows, errors };
}

const GROUPS: PartType[] = ['upright', 'shelf', 'clip', 'foot', 'bracing', 'anchor'];
const REQUIRED_GROUPS: PartType[] = ['upright', 'shelf', 'clip', 'foot'];
const BASE_COLUMNS = ['article_id', 'article_group', 'name', 'net_price_huf'];
const KNOWN_COLUMNS = new Set([...BASE_COLUMNS, 'height_mm', 'length_mm', 'depth_mm', 'load_class', 'max_load_kg']);

/** Per group: which columns must be filled. */
const REQUIRED_FIELDS: Record<PartType, string[]> = {
  upright: ['height_mm'],
  shelf: ['length_mm', 'depth_mm', 'load_class', 'max_load_kg'],
  bracing: ['length_mm'],
  clip: [],
  foot: [],
  anchor: [],
};

/** Accepts "4100", "4 100", "4100,50", "4100.50". Returns NaN for anything else. */
export function parseNumber(v: string): number {
  const s = v.replace(/[\s ]/g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

const distinctSorted = (xs: (number | undefined)[]) =>
  [...new Set(xs.filter((x): x is number => x !== undefined))].sort((a, b) => a - b);

export function buildCatalog(
  parsed: ParsedCsv,
  settings: CatalogSettings,
): { catalog: Catalog; errors: string[]; warnings: string[] } {
  const errors = [...parsed.errors];
  const warnings: string[] = [];

  for (const col of BASE_COLUMNS) {
    if (!parsed.header.includes(col)) errors.push(`Missing column "${col}" in the header row.`);
  }
  const extraColumns = parsed.header.filter((h) => h && !KNOWN_COLUMNS.has(h));

  const parts: Part[] = [];
  const seen = new Map<string, number>();
  for (const { line, values: v } of parsed.rows) {
    const at = `Line ${line}`;
    const sku = v.article_id;
    const type = v.article_group?.toLowerCase() as PartType;
    if (!sku) {
      errors.push(`${at}: article_id is empty.`);
      continue;
    }
    if (seen.has(sku)) errors.push(`${at}: article_id "${sku}" already used on line ${seen.get(sku)}.`);
    seen.set(sku, line);
    if (!GROUPS.includes(type)) {
      errors.push(`${at} (${sku}): unknown article_group "${v.article_group}". Use one of: ${GROUPS.join(', ')}.`);
      continue;
    }
    if (!v.name) errors.push(`${at} (${sku}): name is empty.`);

    const netPrice = parseNumber(v.net_price_huf ?? '');
    if (Number.isNaN(netPrice) || netPrice < 0) {
      errors.push(`${at} (${sku}): net_price_huf "${v.net_price_huf}" is not a valid price.`);
    }
    for (const col of REQUIRED_FIELDS[type]) {
      if (!v[col]) errors.push(`${at} (${sku}): ${col} is required for article_group "${type}".`);
    }

    const num = (col: string) => {
      if (!v[col]) return undefined;
      const n = parseNumber(v[col]);
      if (Number.isNaN(n) || n <= 0) {
        errors.push(`${at} (${sku}): ${col} "${v[col]}" is not a positive number.`);
        return undefined;
      }
      return n;
    };

    const part: Part = { sku, type, name: v.name, netPrice };
    const height = num('height_mm');
    const length = num('length_mm');
    const depth = num('depth_mm');
    const maxLoadKg = num('max_load_kg');
    if (height !== undefined) part.height = height;
    if (length !== undefined) part.length = length;
    if (depth !== undefined) part.depth = depth;
    if (v.load_class) part.load = v.load_class;
    if (maxLoadKg !== undefined) part.maxLoadKg = maxLoadKg;
    const attrs = Object.fromEntries(extraColumns.filter((c) => v[c]).map((c) => [c, v[c]]));
    if (Object.keys(attrs).length) part.attrs = attrs;
    parts.push(part);
  }

  const byType = (t: PartType) => parts.filter((p) => p.type === t);
  for (const t of GROUPS) {
    if (byType(t).length > 0) continue;
    (REQUIRED_GROUPS.includes(t) ? errors : warnings).push(`No articles with article_group "${t}".`);
  }

  const shelves = byType('shelf');
  const heights = distinctSorted(byType('upright').map((p) => p.height));
  const lengths = distinctSorted(shelves.map((p) => p.length));
  const depths = distinctSorted(shelves.map((p) => p.depth));
  const loadIds = [...new Set(shelves.map((p) => p.load!))].filter(Boolean).sort();

  const loadClasses: LoadClass[] = loadIds.map((id) => {
    if (!settings.loadClassNames[id]) warnings.push(`Load class "${id}" has no name in settings.json (loadClassNames).`);
    return {
      id,
      name: settings.loadClassNames[id] ?? id,
      maxKgPerShelf: Math.min(...shelves.filter((p) => p.load === id).map((p) => p.maxLoadKg ?? Infinity)),
    };
  });

  // Gaps the configurator could run into (it would show "missing part" at runtime).
  const has = (pred: (p: Part) => boolean) => parts.some(pred);
  for (const id of loadIds)
    for (const l of lengths)
      for (const d of depths)
        if (!has((p) => p.type === 'shelf' && p.length === l && p.depth === d && p.load === id))
          warnings.push(`No shelf for ${l}×${d} mm, load class ${id}.`);
  for (const l of lengths)
    if (!has((p) => p.type === 'bracing' && p.length === l)) warnings.push(`No bracing for shelf length ${l} mm.`);

  const { loadClassNames: _names, ...rest } = settings;
  return { catalog: { ...rest, heights, lengths, depths, loadClasses, parts }, errors, warnings };
}
