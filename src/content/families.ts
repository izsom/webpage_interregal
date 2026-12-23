// Metalsistem / SIDAC product families, shown as tiles on the product pages and /termekeink.
// Texts translated from metalsistem.com/products; cut-out images © Metalsistem (see assets/photos/CREDITS.md).
import type { ImageMetadata } from 'astro';
import super123 from '../assets/families/super123.png';
import unirack from '../assets/families/unirack.png';
import unishelf from '../assets/families/unishelf.png';
import superinox from '../assets/families/superinox.png';
import super456 from '../assets/families/super456.png';
import superbuild from '../assets/families/superbuild.png';
import unibuild from '../assets/families/unibuild.png';
import superbo from '../assets/families/superbo.png';
import supercant from '../assets/families/supercant.png';
import strongcant from '../assets/families/strongcant.png';
import mobile from '../assets/families/mobile.png';
import mezzanines from '../assets/families/mezzanines.png';
import euroscacco from '../assets/families/euroscacco.png';
import geosintesi from '../assets/families/geosintesi.png';

export interface Family {
  name: string;
  brand?: 'SIDAC';
  text: string;
  features: string[];
  image: ImageMetadata;
  /** official product page */
  url: string;
}

const ms = (slug: string) => `https://www.metalsistem.com/products/${slug}/`;

export const families = {
  super123: { name: 'Super 1-2-3', text: 'Csavar nélküli horganyzott polc kézi árukezeléshez – raktárba, irodába, otthonra.', features: ['Csavar nélküli', 'Horganyzott', '33 mm osztás', 'Könnyű teher'], image: super123, url: ms('super123') },
  unirack: { name: 'Unirack', text: 'Ipari polcrendszer, többszintes kivitelben és függesztett járószintekhez is.', features: ['Horganyzott', '33 mm osztás', 'Többszintes', 'CE'], image: unirack, url: ms('unirack') },
  unishelf: { name: 'Unishelf', text: 'Nagy fesztávú polc terjedelmes, kézzel mozgatott árukhoz.', features: ['Nagy fesztáv', 'Horganyzott', '33 mm osztás'], image: unishelf, url: ms('unishelf') },
  superinox: { name: 'Superinox', text: 'Rozsdamentes acél polc élelmiszer-, gyógyszer- és vegyipari helyekre.', features: ['HACCP', 'Rozsdamentes', 'Könnyű teher'], image: superinox, url: ms('superinox') },
  super456: { name: 'Super 4-5-6', text: 'Raklapos állvány és galéria 33 mm-es zárt oszlopprofillal.', features: ['Nagy teherbírás', 'Zárt profil', 'Horganyzott', 'CE'], image: super456, url: ms('super456') },
  superbuild: { name: 'Superbuild', text: 'Hagyományos raklapos állvány 50 mm-es osztással.', features: ['Nagy teherbírás', 'Horganyzott', 'CE'], image: superbuild, url: ms('superbuild') },
  unibuild: { name: 'Unibuild', text: 'Nehéz raklapos állvány 130 mm-es oszloppal a legnagyobb terhekhez.', features: ['Nagy teherbírás', 'Kétoldalas', 'Horganyzott', 'CE'], image: unibuild, url: ms('unibuild') },
  superbo: { name: 'Superbo', text: 'Behajtható (drive-in) és push back raklapos állvány tömör tároláshoz.', features: ['Drive-in', 'Push back', 'Zárt profil', 'CE'], image: superbo, url: ms('superbo') },
  supercant: { name: 'Supercant', text: 'Csavar nélküli horganyzott karos állvány könnyű és közepes terhekhez.', features: ['Karos', 'Csavar nélküli', 'Horganyzott'], image: supercant, url: ms('supercant') },
  strongcant: { name: 'Strongcant', text: 'Szabadalmaztatott karos állvány nehéz, hosszú árukhoz.', features: ['Karos', 'Nagy teherbírás', 'Horganyzott'], image: strongcant, url: ms('strongcant') },
  mobile: { name: 'Mobibasic · Mobieasy · Mobifront', text: 'Kézi gördíthető alvázak polcokhoz és állványokhoz.', features: ['Gördíthető', 'Kevés karbantartás'], image: mobile, url: ms('mobile-bases') },
  mezzanines: { name: 'Galériák és járószintek', text: 'Többszintes, nyitott járófelületek és függesztett folyosók polcrendszerre építve.', features: ['Moduláris', 'Horganyzott', 'CE'], image: mezzanines, url: ms('mezzanines') },
  euroscacco: { name: 'Euroscacco', brand: 'SIDAC', text: 'Moduláris eladótéri polc 500–1500 mm-es modulokkal, gyorsan átrendezhető.', features: ['25 / 50 mm osztás', 'Sok kiegészítő', 'Porfestett'], image: euroscacco, url: ms('euroscacco') },
  geosintesi: { name: 'Geosintesi', brand: 'SIDAC', text: 'Pénztárpultok kis üzlettől hipermarketig, egyedi méretre konfigurálva.', features: ['1993 óta', 'Egyedi méret', 'Olasz gyártás'], image: geosintesi, url: ms('geosintesi') },
} satisfies Record<string, Family>;

export type FamilyId = keyof typeof families;

/** Grouping for the overview on /termekeink (mirrors metalsistem.com/products). */
export const familyGroups: { title: string; slug: string; ids: FamilyId[] }[] = [
  { title: 'Polcos állványok', slug: 'polcos-allvanyok', ids: ['super123', 'unirack', 'unishelf', 'superinox'] },
  { title: 'Raklapos állványok', slug: 'raklapos-allvanyok', ids: ['super456', 'superbuild', 'unibuild', 'superbo'] },
  { title: 'Karos állványok', slug: 'karos-allvanyok', ids: ['supercant', 'strongcant'] },
  { title: 'Gördíthető és többszintes', slug: 'gorditheto-allvanyok', ids: ['mobile', 'mezzanines'] },
  { title: 'Üzletberendezés', slug: 'uzletberendezes', ids: ['euroscacco', 'geosintesi'] },
];
