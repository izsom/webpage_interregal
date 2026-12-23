// Company data, taken from the current interregal.hu (Kapcsolat, Cégünkről).
// TODO(InterRegal): confirm the public email address (the old site hides it) and the phone numbers.
export const site = {
  name: 'InterRegal Hungária Kft.',
  shortName: 'InterRegal',
  founded: 1992,
  phone: '+36 30 951 1428',
  phoneHref: 'tel:+36309511428',
  email: 'info@interregal.hu',
  seat: '1136 Budapest, Pannónia utca 30. III. em. 1.',
  companyReg: 'Cg. 01-09-715263',
  taxNumber: '10784374-2-41',
  offices: [
    { city: 'Budaörs', address: '2040 Budaörs, Felsőhatár u. 45.', phone: '+36 23 441 412', phoneHref: 'tel:+3623441412' },
    { city: 'Veszprém', address: '8200 Veszprém, Tizenháromváros tér 25.', phone: '+36 88 407 369', phoneHref: 'tel:+3688407369' },
  ],
  pickupLocations: ['Budaörs, Felsőhatár u. 45.', 'Veszprém, Tizenháromváros tér 25.'],
};

/** Internal link with the deploy base path ('/' normally, '/webpage_interregal' on the GitHub Pages preview). */
export const u = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;

export const mapHref = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const nav = [
  { href: '/termekeink', label: 'Termékeink' },
  {
    label: 'Felhasználás',
    children: [
      { href: '/felhasznalas/ceges', label: 'Céges ügyfeleknek' },
      { href: '/felhasznalas/privat', label: 'Otthonra, garázsba' },
    ],
  },
  { href: '/polckalkulator', label: 'Polckalkulátor' },
  { href: '/cegunkrol', label: 'Cégünkről' },
] as const;
