import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// BASE_PATH / SITE_URL are set by the GitHub Pages preview build (.github/workflows/preview.yml).
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.interregal.hu',
  base: process.env.BASE_PATH || '/',
  integrations: [react()],
});
