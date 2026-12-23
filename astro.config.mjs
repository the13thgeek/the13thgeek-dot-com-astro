// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import rehypeChatReplays from './src/lib/markdown/rehype-chat-replays';
import rehypeEmbeds from './src/lib/markdown/rehype-embeds';
import rehypeFigures from './src/lib/markdown/rehype-figures';
import rehypeImageSizes from './src/lib/markdown/rehype-image-sizes';

// https://astro.build/config
export default defineConfig({
  // Old URLs that moved. Static builds get a tiny page that forwards to the new address.
  redirects: {
    '/about': '/profile',
    '/field-notes/sakura-sightings': '/field-notes/lost-chronicles-sakura/',
  },
  site: 'https://the13thgeek.com',
  integrations: [
    react(),
    // The design system preview lives outside src/pages so it never ships with the site.
    // `npm run dev` still serves it at /dev/design-system; `astro build` leaves it out.
    {
      name: 'dev-only-pages',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command === 'dev') injectRoute({ pattern: '/dev/design-system', entrypoint: './src/dev/design-system.astro' });
        },
      },
    },
    // Writes sitemap-index.xml (+ sitemap-0.xml) at build time from every page Astro builds,
    // so search engines find every post and project. Leave out pages nobody should land on.
    sitemap({
      filter: (page) =>
        !page.includes('/dev/') &&      // dev-only pages (never built, but kept here as a guard)
        !page.endsWith('/404/') &&
        !page.endsWith('/about/'),      // redirect page, not real content
    }),
  ],
  // Extra steps for every Markdown post, run in this order after Markdown becomes HTML (see each file):
  // lone replay: links -> Twitch-style chat boxes, lone video/social links -> click-to-load players and link cards, images -> figures and galleries,
  // then real width/height on every image. Fenced code (```js) is coloured by Shiki, built into Astro.
  markdown: {
    processor: satteri({ hastPlugins: [rehypeChatReplays, rehypeEmbeds, rehypeFigures, rehypeImageSizes] }),
    shikiConfig: { theme: 'github-dark' },
  },
  base: '/',
  // Keep the built HTML formatted so View Source is readable (Astro squashes it onto a few
  // long lines by default). GitHub Pages gzips responses, so the extra whitespace costs little.
  compressHTML: false,
});