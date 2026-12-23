// Product categories – one page each under /termekeink/[slug].
// First-draft texts based on the current interregal.hu and metalsistem.com. TODO(InterRegal): review.
import type { ImageMetadata } from 'astro';
import type { FamilyId } from './families';
import polcos1 from '../assets/photos/ms-s123-aisle.jpg';
import polcos2 from '../assets/photos/polcos-1.jpg';
import polcos3 from '../assets/photos/polcos-2.jpg';
import raklapos1 from '../assets/photos/raklapos-1.jpg';
import raklapos2 from '../assets/photos/raklapos-2.jpg';
import raklapos3 from '../assets/photos/ref-1.jpg';
import karos1 from '../assets/photos/karos-1.jpg';
import karos2 from '../assets/photos/karos-2.jpg';
import gord1 from '../assets/photos/gorditheto-1.jpg';
import gord2 from '../assets/photos/gorditheto-2.jpg';
import galeria1 from '../assets/photos/ms-galeria.jpg';
import galeria2 from '../assets/photos/galeria-1.jpg';
import gumi1 from '../assets/photos/gumi-1.jpg';
import uzlet1 from '../assets/photos/uzlet-1.jpg';
import shopFood from '../assets/photos/ms-shop-food.jpg';
import checkout1 from '../assets/photos/ms-checkout-1.jpg';
import kieg1 from '../assets/photos/kiegeszito-1.jpg';

export type Audience = 'ceges' | 'privat';

export interface Product {
  slug: string;
  title: string;
  /** one line for cards */
  short: string;
  /** paragraphs on the product page */
  body: string[];
  uses: string[];
  /** Metalsistem / SIDAC product families (tiles, see families.ts) */
  families: FamilyId[];
  /** partner lines without a Metalsistem tile, shown as text */
  otherLines?: string[];
  audience: Audience[];
  images: { src: ImageMetadata; alt: string }[];
}

export const products: Product[] = [
  {
    slug: 'polcos-allvanyok',
    title: 'Polcos állványok',
    short: 'Csavar nélkül összeépíthető fém polcok kézi árukezeléshez – raktárba, irodába, garázsba.',
    body: [
      'A Metalsistem Super 1-2-3 polcrendszer horganyzott acélból készül, és csavar nélkül, kalapáccsal összeépíthető. A polcszintek 33 mm-enként állíthatók, a rendszer később bővíthető vagy átépíthető.',
      'Nagyobb raktárakhoz az Unirack és az Unishelf hosszabb fesztávot és nagyobb teherbírást ad. Élelmiszeripari és gyógyszeripari helyekre a rozsdamentes Superinox ajánlott.',
    ],
    uses: ['Alkatrész- és kézi árutárolás', 'Irattár, archívum', 'Webshop-raktár, kiszedés', 'Garázs, pince, kamra'],
    families: ['super123', 'unirack', 'unishelf', 'superinox'],
    audience: ['ceges', 'privat'],
    images: [
      { src: polcos1, alt: 'Horganyzott Metalsistem Super 1-2-3 polcsorok raktárban' },
      { src: polcos2, alt: 'Többszintes Unirack polcrendszer raktárban' },
      { src: polcos3, alt: 'Irodai polcos állvány iratrendezőkkel' },
    ],
  },
  {
    slug: 'raklapos-allvanyok',
    title: 'Raklapos állványok',
    short: 'Raklapos áruk tárolása targoncával – a teherbírás és a méret az igényhez igazítva.',
    body: [
      'A raklapos állványokat a tárolt raklapok súlyához, méretéhez és a targonca emelési magasságához tervezzük. A Super 4-5-6 és a Superbuild a leggyakoribb megoldás, nagy terheléshez az Unibuild készül.',
      'Behajtható (drive-in) és push back változatban is szállítjuk, ha kevés cikkből sok raklapot kell tömören tárolni.',
    ],
    uses: ['Logisztikai és elosztó raktár', 'Gyártás alapanyag- és késztermékraktára', 'Ital- és élelmiszer-nagykereskedelem', 'Hűtőházak (drive-in)'],
    families: ['super456', 'superbuild', 'unibuild', 'superbo'],
    audience: ['ceges'],
    images: [
      { src: raklapos1, alt: 'Raklapos állványsor üres raktárfolyosóval' },
      { src: raklapos2, alt: 'Italos raklapokkal megrakott raklapos állvány' },
      { src: raklapos3, alt: 'InterRegal által telepített raklapos állvány teherbírási táblával' },
    ],
  },
  {
    slug: 'karos-allvanyok',
    title: 'Karos állványok',
    short: 'Hosszú és terjedelmes áruk – csövek, profilok, lemezek, faanyag – tárolására.',
    body: [
      'A karos (konzolos) állványon nincs elülső oszlop, így a hosszú áru teljes hosszában szabadon be- és kitárolható. Egy- és kétoldalas kivitelben, beltérre és kültérre is.',
      'A Supercant könnyű és közepes, a Strongcant nehéz terhekhez készül.',
    ],
    uses: ['Fém- és faanyag-kereskedés', 'Csövek, profilok, lemezek', 'Építőanyag-telep', 'Gyártóüzemek alapanyagai'],
    families: ['supercant', 'strongcant'],
    audience: ['ceges'],
    images: [
      { src: karos2, alt: 'Kék karos állvány hosszú áruval' },
      { src: karos1, alt: 'Karos állvány lemezáruval megrakva' },
    ],
  },
  {
    slug: 'gorditheto-allvanyok',
    title: 'Gördíthető állványok',
    short: 'Sínen gördülő polcok és raklapos állványok: ugyanakkora alapterületen akár kétszer annyi tárolóhely.',
    body: [
      'A gördíthető rendszerben az állványok sínen mozgó alvázakon állnak, és csak ott nyílik folyosó, ahol éppen szükség van rá. Így a fix folyosók helye is tárolásra használható.',
      'Kézi hajtókaros változatot ajánlunk irattárakba és archívumokba, elektromos alvázat a raklapos raktárakba. A Kredit a Metalsistem-csoport tagja.',
    ],
    uses: ['Irattár, archívum, könyvtár', 'Hűtött raktár', 'Raklapos raktár kevés hellyel', 'Gördíthető karos állvány hosszú árukhoz'],
    families: ['mobile'],
    otherLines: ['Kredit (a Metalsistem-csoport tagja)'],
    audience: ['ceges'],
    images: [
      { src: gord2, alt: 'Kézi hajtókaros gördíthető polcrendszer irattárban' },
      { src: gord1, alt: 'Gördíthető raklapos állvány kék alvázakon' },
    ],
  },
  {
    slug: 'galeriak',
    title: 'Galériák és többszintes rendszerek',
    short: 'A belmagasság kihasználása: polcrendszerre épített járószintek lépcsővel, korláttal.',
    body: [
      'Ha a raktár magas, de az alapterület kevés, a polcrendszerre járószint építhető. Így két vagy három szinten folyhat a kézi kiszedés.',
      'A galériához lépcsőt, korlátot, árufeladó kaput és teherliftet is tervezünk.',
    ],
    uses: ['Alkatrészraktár', 'Webshop-raktár', 'Gumiabroncs-tárolás több szinten', 'Irodai és szociális helyiségek a raktár fölött'],
    families: ['mezzanines', 'super456', 'unirack'],
    audience: ['ceges'],
    images: [
      { src: galeria1, alt: 'Kétszintes polcrendszer kék lépcsővel' },
      { src: galeria2, alt: 'InterRegal által épített többszintes polcrendszer' },
    ],
  },
  {
    slug: 'gumiabroncs-tarolas',
    title: 'Gumiabroncs-tárolás',
    short: 'Gumiszervizeknek és kereskedőknek: abroncsok és kerekek rendezett, jól azonosítható tárolása.',
    body: [
      'Az abroncstároló polcok mélységét és szintmagasságát a gumik méretéhez szabjuk. Többszintes kivitelben a szerviz fölötti teret is kihasználja.',
      'Otthonra a polckalkulátorban egy kész garnitúrás kiindulópont is van.',
    ],
    uses: ['Gumiszerviz', 'Autókereskedés', 'Szezonális gumihotel', 'Otthoni garázs'],
    families: ['unirack', 'super123', 'mezzanines'],
    audience: ['ceges', 'privat'],
    images: [{ src: gumi1, alt: 'Gumiabroncs-tároló polcrendszer jelölt mezőkkel' }],
  },
  {
    slug: 'uzletberendezes',
    title: 'Üzletberendezés',
    short: 'SIDAC eladótéri polcok és pénztárpultok élelmiszer- és szaküzleteknek, a kisbolttól a hipermarketig.',
    body: [
      'A SIDAC a Metalsistem üzletberendezési márkája. Az Euroscacco eladótéri polcrendszer 500–1500 mm-es modulokból, 25 vagy 50 mm-es osztással épül, így a kínálat szezononként gyorsan átrendezhető. Pékáru-, elektronikai, sport-, barkács- és kisállat-szaküzletekhez külön kiegészítők készülnek.',
      'A Geosintesi pénztárpultokat a SIDAC 1993 óta gyártja: szalagos és szalag nélküli kivitelben, élelmiszer- és non-food üzletekbe, az üzlet méretére konfigurálva.',
      'Az üzlet alaprajza alapján tervezünk, és a raktárrészt – Cash & Carry esetén a raklapos állványokat is – ugyanabból a rendszerből rendezzük be.',
    ],
    uses: ['Élelmiszerüzlet, szupermarket', 'Pékáru', 'Barkácsáruház, kertészet', 'Elektronika, sport, szaküzlet', 'Cash & Carry', 'Pénztárzóna'],
    families: ['euroscacco', 'geosintesi'],
    audience: ['ceges'],
    images: [
      { src: shopFood, alt: 'SIDAC Euroscacco polcsorok egy élelmiszerüzletben' },
      { src: checkout1, alt: 'SIDAC Geosintesi pénztárpult szalaggal' },
      { src: uzlet1, alt: 'SIDAC eladótéri polcok egy veszprémi üzletben' },
    ],
  },
  {
    slug: 'kiegeszitok',
    title: 'Kiegészítők',
    short: 'Görgős polcok, tárolódobozok, fiókok, hátfalak és elválasztók a polcrendszerekhez.',
    body: [
      'A polcrendszerekhez műanyag tárolódobozokat, fiókokat, hátfalakat, polcelválasztókat és görgős (átfolyós) polcokat is szállítunk.',
      'Egy meglévő Metalsistem-polc bővítéséhez is kérhet ajánlatot.',
    ],
    uses: ['Kiszedési hely (görgős polc)', 'Apró alkatrészek dobozokban', 'Bővítés, átalakítás'],
    families: ['super123'],
    otherLines: ['Plasticline műanyag dobozok és fiókok'],
    audience: ['ceges', 'privat'],
    images: [{ src: kieg1, alt: 'Sárga görgős átfolyó polc' }],
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
