// Gives every post image its real width and height, read from the file in public/ at build time.
// With those two numbers the browser reserves the right amount of space before the photo arrives,
// so the text no longer jumps down as images load (that jump is "layout shift").
// Also adds loading="lazy" (photos further down load only as you scroll near them) and decoding="async".
// Posters of self-hosted videos get the same treatment.
import path from 'node:path';
import sharp from 'sharp';
import { defineHastPlugin } from 'satteri';

const PUBLIC = path.resolve('public');

// Several posts reuse the same photo, so remember each size once.
const cache = new Map<string, Promise<{ width?: number; height?: number }>>();
const sizeOf = (src: string) => {
  if (!cache.has(src)) {
    cache.set(src, sharp(path.join(PUBLIC, decodeURI(src))).metadata().catch(() => ({})));
  }
  return cache.get(src)!;
};

export default defineHastPlugin({
  name: 'field-notes-image-sizes',
  element: {
    filter: ['img', 'video'],
    // An async visitor: the build waits for it before writing the page.
    async visit(node, ctx) {
      const isImg = node.tagName === 'img';
      const src = String((isImg ? node.properties.src : node.properties.poster) ?? '');
      if (isImg) {
        if (!node.properties.loading) ctx.setProperty(node, 'loading', 'lazy');
        if (!node.properties.decoding) ctx.setProperty(node, 'decoding', 'async');
      }
      if (!src.startsWith('/') || node.properties.width) return;   // remote images: we can't measure them
      const { width, height } = await sizeOf(src);
      if (width && height) {
        ctx.setProperty(node, 'width', width);
        ctx.setProperty(node, 'height', height);
      }
    },
  },
});
