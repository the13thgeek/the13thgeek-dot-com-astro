// Turns post images into proper <figure>s, image-only lists into galleries, and .mp4 "images" into videos.
//
// What you write in Markdown:
//   ![What's in the photo](/assets/field-notes/x.webp "Caption under the photo")
// What visitors get:
//   <figure><img alt="What's in the photo" ...><figcaption>Caption under the photo</figcaption></figure>
//
// The alt describes the picture for screen readers; the quoted title becomes the visible caption.
// Leave the title out and you get a figure without a caption.
//
//   * ![](/a.webp "First")       A list where EVERY item is just an image becomes a gallery grid.
//   * ![](/b.webp "Second")      Each tile is a button that opens the photo full size
//                                (src/scripts/field-notes-media.ts does the opening).
//
//   ![Description](/assets/field-notes/clip.mp4 "Caption")
//                                An "image" ending in .mp4 becomes a <video> that only downloads when played.
//                                Put a poster next to it named clip-poster.webp.
import fs from 'node:fs';
import path from 'node:path';
import type { Element, ElementContent } from 'hast';
import { defineHastPlugin } from 'satteri';
import { h, text, onlyChild, realChildren } from './hast';

const PUBLIC = path.resolve('public');

/** A copy of the <img> without its title (so no tooltip is left behind), plus the title as caption text. */
function splitCaption(img: Readonly<Element>): { img: Element; caption: string } {
  const { title, ...properties } = img.properties;
  return { img: h('img', properties), caption: typeof title === 'string' ? title.trim() : '' };
}

/** <img> -> <video> when the "image" is an .mp4 */
function asMedia(img: Element): Element {
  const src = String(img.properties.src ?? '');
  if (!src.endsWith('.mp4')) return img;
  const poster = src.replace(/\.mp4$/, '-poster.webp');
  const hasPoster = src.startsWith('/') && fs.existsSync(path.join(PUBLIC, poster));
  const label = String(img.properties.alt ?? '');
  return h('video', {
    src,
    controls: true,
    playsInline: true,
    preload: 'none',                    // nothing downloads until someone presses play
    ...(hasPoster ? { poster } : {}),
    ...(label ? { ariaLabel: label } : {}),
  });
}

/** <figure> with the image (or video) and, when there is one, the caption. */
function figure(source: Readonly<Element>, zoomable = false): Element {
  const { img, caption } = splitCaption(source);
  let media = asMedia(img);
  if (zoomable && media.tagName === 'img') {
    // Gallery photos sit inside a button, so keyboard users can open them too
    const what = caption || String(img.properties.alt || '') || 'photo';
    media = h('button', { type: 'button', className: ['gallery__zoom'], ariaLabel: `Enlarge: ${what}` }, [media]);
  }
  return h('figure', zoomable ? { className: ['gallery__item'] } : {}, [
    media,
    ...(caption ? [h('figcaption', {}, [text(caption)])] : []),
  ]);
}

/** The single <img> in a list item, whether the list is "tight" (li > img) or "loose" (li > p > img). */
function imageInItem(li: Readonly<Element>): Readonly<Element> | undefined {
  const child = onlyChild(li);
  if (!child) return undefined;
  if (child.tagName === 'img') return child;
  if (child.tagName === 'p') return onlyChild(child, 'img');
  return undefined;
}

export default defineHastPlugin({
  name: 'field-notes-figures',
  element: {
    filter: ['p', 'ul'],
    visit(node, ctx) {
      // A paragraph that holds nothing but one image -> <figure>
      if (node.tagName === 'p') {
        const parent = ctx.parent(node);
        if (parent?.type === 'element' && parent.tagName === 'li') return; // handled with its list below
        const img = onlyChild(node, 'img');
        if (img) ctx.replaceNode(node, figure(img));
        return;
      }

      // A list where every item is only an image -> gallery
      const items = realChildren(node).filter((c): c is Element => c.type === 'element');
      const images = items.map(imageInItem);
      if (items.length > 1 && images.every(Boolean)) {
        const tiles: ElementContent[] = images.map((img) => figure(img!, true));
        ctx.replaceNode(node, h('div', { className: ['gallery'], role: 'group', ariaLabel: 'Photo gallery' }, tiles));
      }
    },
  },
});
