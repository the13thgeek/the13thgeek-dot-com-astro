// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // Old URLs that moved. Static builds get a tiny page that forwards to the new address.
  redirects: {
    '/about': '/profile',
  },
  site: 'https://the13thgeek.com',
  integrations: [
    react(),
    // Writes sitemap-index.xml (+ sitemap-0.xml) at build time from every page Astro builds,
    // so search engines find every post and project. Leave out pages nobody should land on.
    sitemap({
      filter: (page) =>
        !page.includes('/dev/') &&      // design system preview (deleted before launch anyway)
        !page.endsWith('/404/') &&
        !page.endsWith('/about/'),      // redirect page, not real content
    }),
  ],
  base: '/',
  // Keep the built HTML formatted so View Source is readable (Astro squashes it onto a few
  // long lines by default). GitHub Pages gzips responses, so the extra whitespace costs little.
  compressHTML: false,
});