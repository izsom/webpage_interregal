import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CatalogSettings } from '../engine/types';
import { buildCatalog, parseCsv, parseNumber } from './csv';
import generated from './catalog.generated.json';

const settings = JSON.parse(
  readFileSync(new URL('./settings.json', import.meta.url), 'utf8'),
) as CatalogSettings;

const HEADER = 'article_id;article_group;name;height_mm;length_mm;depth_mm;load_class;max_load_kg;net_price_huf';
const MINIMAL = [
  HEADER,
  'UP-2000;upright;Oszlop 2000 mm;2000;;;;1300;4100',
  'SH-900;shelf;Polc 900×400;;900;400;S1;80;4740',
  'CL;clip;Klipsz;;;;;;60',
  'FT;foot;Talp;;;;;;250',
  'BR-900;bracing;Merevítő;;900;;;;2400',
  'AN;anchor;Rögzítő;;;;;;900',
];
const build = (lines: string[]) => buildCatalog(parseCsv(lines.join('\n')), settings);

describe('parseCsv', () => {
  it('handles BOM, CRLF, comments, blank lines and quoted delimiters', () => {
    const text = '﻿# comment line;;;\r\na;b;c\r\n\r\n1;"x; ""y""";3\r\n# another\r\n4;5;6\r\n';
    const { header, rows, errors } = parseCsv(text);
    expect(errors).toEqual([]);
    expect(header).toEqual(['a', 'b', 'c']);
    expect(rows.map((r) => r.values)).toEqual([
      { a: '1', b: 'x; "y"', c: '3' },
      { a: '4', b: '5', c: '6' },
    ]);
    expect(rows.map((r) => r.line)).toEqual([4, 6]);
  });

  it('detects comma-separated files (Google Sheets export)', () => {
    const { header, rows } = parseCsv('a,b\n"1,5",2\n');
    expect(header).toEqual(['a', 'b']);
    expect(rows[0].values).toEqual({ a: '1,5', b: '2' });
  });

  it('keeps line numbers correct across multi-line quoted fields', () => {
    const { rows } = parseCsv('a;b\n"line1\nline2";x\ny;z\n');
    expect(rows.map((r) => r.line)).toEqual([2, 4]);
  });

  it('reports an unterminated quote', () => {
    expect(parseCsv('a;b\n"oops;1\n').errors[0]).toMatch(/unterminated/);
  });
});

describe('parseNumber', () => {
  it('accepts decimal comma, point and thousand spaces', () => {
    expect(parseNumber('4100')).toBe(4100);
    expect(parseNumber('4 100')).toBe(4100);
    expect(parseNumber('4100,50')).toBe(4100.5);
    expect(parseNumber('4100.50')).toBe(4100.5);
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('')).toBeNaN();
  });
});

describe('buildCatalog', () => {
  it('builds parts and derives dimensions and load classes', () => {
    const { catalog, errors, warnings } = build(MINIMAL);
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    expect(catalog.heights).toEqual([2000]);
    expect(catalog.lengths).toEqual([900]);
    expect(catalog.depths).toEqual([400]);
    expect(catalog.loadClasses).toEqual([{ id: 'S1', name: 'Super 1 – könnyű', maxKgPerShelf: 80 }]);
    expect(catalog.parts.find((p) => p.sku === 'SH-900')).toEqual({
      sku: 'SH-900', type: 'shelf', name: 'Polc 900×400', netPrice: 4740,
      length: 900, depth: 400, load: 'S1', maxLoadKg: 80,
    });
    expect(catalog.vatRate).toBe(settings.vatRate);
    expect('loadClassNames' in catalog).toBe(false);
  });

  it('keeps extra columns as attrs', () => {
    const lines = [HEADER + ';weight_kg;finish', ...MINIMAL.slice(1).map((l) => l + ';;')];
    lines[1] = 'UP-2000;upright;Oszlop;2000;;;;1300;4100;2,4;horganyzott';
    const { catalog, errors } = build(lines);
    expect(errors).toEqual([]);
    expect(catalog.parts[0].attrs).toEqual({ weight_kg: '2,4', finish: 'horganyzott' });
    expect(catalog.parts[1].attrs).toBeUndefined();
  });

  it('reports data errors with line numbers', () => {
    const { errors } = build([
      ...MINIMAL,
      'UP-2000;upright;Duplicate;1800;;;;;100', // line 8
      'X1;rack;Unknown group;;;;;;100', // line 9
      'X2;shelf;Missing depth;;900;;S1;80;100', // line 10
      'X3;clip;Bad price;;;;;;sok', // line 11
      'X4;upright;Bad height;abc;;;;;100', // line 12
    ]);
    expect(errors).toEqual([
      'Line 8: article_id "UP-2000" already used on line 2.',
      expect.stringMatching(/^Line 9 \(X1\): unknown article_group "rack"/),
      'Line 10 (X2): depth_mm is required for article_group "shelf".',
      'Line 11 (X3): net_price_huf "sok" is not a valid price.',
      'Line 12 (X4): height_mm "abc" is not a positive number.',
    ]);
  });

  it('requires the base columns and the core article groups', () => {
    const { errors } = build(['article_id;name', 'A;x']);
    expect(errors).toContain('Missing column "article_group" in the header row.');
    expect(errors).toContain('Missing column "net_price_huf" in the header row.');
  });

  it('warns about missing shelf combinations and bracing', () => {
    const { warnings } = build([
      ...MINIMAL,
      'SH-1200;shelf;Polc 1200×500;;1200;500;S2;150;6000',
    ]);
    expect(warnings).toContain('No shelf for 900×500 mm, load class S1.');
    expect(warnings).toContain('No bracing for shelf length 1200 mm.');
  });
});

describe('articles.csv', () => {
  it('is the source of the generated catalog (run "npm run catalog" after editing)', () => {
    const csv = readFileSync(new URL('./articles.csv', import.meta.url), 'utf8');
    const { catalog, errors } = buildCatalog(parseCsv(csv), settings);
    expect(errors).toEqual([]);
    expect(generated).toEqual(JSON.parse(JSON.stringify(catalog)));
  });
});
