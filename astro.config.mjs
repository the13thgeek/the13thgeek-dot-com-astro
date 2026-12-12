// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  // Old URLs that moved. Static builds get a tiny page that forwards to the new address.
  redirects: {
    '/about': '/profile',
  },
  site: 'https://the13thgeek.com',
  integrations: [react()],
  base: '/',
  // Keep the built HTML formatted so View Source is readable (Astro squashes it onto a few
  // long lines by default). GitHub Pages gzips responses, so the extra whitespace costs little.
  compressHTML: false,
});