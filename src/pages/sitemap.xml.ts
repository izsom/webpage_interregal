import type { APIRoute } from 'astro';
import { products } from '../content/products';
import { u } from '../site';

const paths = [
  '/', '/termekeink', ...products.map((p) => `/termekeink/${p.slug}`),
  '/felhasznalas/ceges', '/felhasznalas/privat', '/polckalkulator', '/cegunkrol', '/kapcsolat',
];

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
      .map((p) => `  <url><loc>${new URL(u(p), site)}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
    { headers: { 'content-type': 'application/xml' } },
  );
