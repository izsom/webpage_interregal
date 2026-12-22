// All dimensions are in millimetres, all prices are net HUF unless stated otherwise.

export type PartType = 'upright' | 'shelf' | 'clip' | 'foot' | 'bracing' | 'anchor';

export interface Part {
  sku: string;
  type: PartType;
  name: string;
  netPrice: number;
  height?: number;
  length?: number;
  depth?: number;
  load?: string;
  /** Shelf: max load per shelf. Upright: max load per bay. */
  maxLoadKg?: number;
  /** Extra CSV columns, kept for later use (e.g. weight, finish). */
  attrs?: Record<string, string>;
}

/** Derived from the shelf articles; maxKgPerShelf is the lowest value within the class. */
export interface LoadClass {
  id: string;
  name: string;
  maxKgPerShelf: number;
}

export interface Catalog {
  placeholder: boolean;
  currency: string;
  vatRate: number;
  /** Hole pitch of the uprights; shelf heights snap to this. */
  pitchMm: number;
  uprightWidthMm: number;
  bottomShelfMm: number;
  topClearanceMm: number;
  minShelfGapMm: number;
  heights: number[];
  depths: number[];
  lengths: number[];
  loadClasses: LoadClass[];
  rules: {
    clipsPerShelf: number;
    /** One rear X-bracing kit per this many bays (at least one). */
    bracingEveryBays: number;
    /** Height / depth ratio above which wall anchoring is strongly recommended. */
    anchorRatio: number;
    maxBays: number;
  };
  parts: Part[];
}

/** Everything in the catalog that is not an article row (src/configurator/catalog/settings.json). */
export type CatalogSettings = Omit<Catalog, 'heights' | 'depths' | 'lengths' | 'loadClasses' | 'parts'> & {
  loadClassNames: Record<string, string>;
};

export interface BayConfig {
  length: number;
  levels: number;
  load: string;
}

/** Height and depth are shared by the whole row, because neighbouring bays share uprights. */
export interface Config {
  wallWidth: number;
  height: number;
  depth: number;
  bays: BayConfig[];
  wallAnchors: boolean;
}

export interface LayoutBay extends BayConfig {
  /** Left edge of the clear opening (inside the left upright). */
  x: number;
  /** Shelf heights from the floor (top surface). */
  shelfY: number[];
}

export interface Layout {
  wallWidth: number;
  height: number;
  depth: number;
  uprightWidth: number;
  totalWidth: number;
  /** Left edge of each upright. */
  uprightX: number[];
  bays: LayoutBay[];
  wallAnchors: boolean;
}

export interface BomLine {
  sku: string;
  name: string;
  qty: number;
  unitNet: number;
  totalNet: number;
}

export interface Totals {
  net: number;
  vat: number;
  gross: number;
  currency: string;
}

export interface Issue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  bay?: number;
}
