import { site } from '../site';

// schema.org data for Google (homepage + Kapcsolat).
export const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: site.name,
  url: 'https://www.interregal.hu',
  logo: 'https://www.interregal.hu/apple-touch-icon.png',
  telephone: site.phone,
  email: site.email,
  foundingDate: String(site.founded),
  taxID: site.taxNumber,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Pannónia utca 30. III. em. 1.',
    postalCode: '1136',
    addressLocality: 'Budapest',
    addressCountry: 'HU',
  },
  department: site.offices.map((o) => ({
    '@type': 'LocalBusiness',
    name: `${site.shortName} ${o.city}`,
    telephone: o.phone,
    address: { '@type': 'PostalAddress', streetAddress: o.address.replace(/^\d{4} \S+, /, ''), postalCode: o.address.slice(0, 4), addressLocality: o.city, addressCountry: 'HU' },
  })),
};
