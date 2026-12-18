// Turns a link that sits alone on its own line into something richer:
//
//   [Video title](https://www.youtube.com/watch?v=ID)   -> click-to-load video (YouTube or Vimeo)
//   [View this post on Instagram](https://www.instagram.com/p/...)   -> a small link card
//
// Videos use a "facade": the page shows a dark tile with a play button and the title, and the real
// player (youtube-nocookie.com / player.vimeo.com with dnt=1) is only created when someone presses play.
// Until then nothing is loaded from YouTube or Vimeo, so no tracking and no ~1 MB of player script per video.
// The tile is a normal link, so it still works without JavaScript (it opens the video on YouTube).
// src/scripts/field-notes-media.ts swaps the tile for the player.
//
// Instagram, Facebook and X posts become a link card instead of their embed scripts, which track
// visitors and often break when a post is deleted.
//
// A link inside a sentence is left alone: only a paragraph that is nothing but the link changes.
import { defineHastPlugin } from 'satteri';
import { h, text, onlyChild, textOf, icon } from './hast';

interface Video { provider: 'YouTube' | 'Vimeo'; player: string }

function videoFor(url: URL): Video | undefined {
  const host = url.hostname.replace(/^www\./, '');
  let id: string | null = null;
  if (host === 'youtube.com' || host === 'm.youtube.com') id = url.searchParams.get('v');
  if (host === 'youtu.be') id = url.pathname.slice(1);
  if (id && /^[\w-]{11}$/.test(id)) {
    return { provider: 'YouTube', player: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` };
  }
  if (host === 'vimeo.com' && /^\/\d+$/.test(url.pathname)) {
    return { provider: 'Vimeo', player: `https://player.vimeo.com/video${url.pathname}?autoplay=1&dnt=1` };
  }
  return undefined;
}

// hostname -> [label, icon id in public/assets/global/icons.svg]
const SOCIAL: Record<string, [string, string]> = {
  'instagram.com': ['Instagram', 'instagram'],
  'facebook.com': ['Facebook', 'facebook'],
  'twitter.com': ['X (Twitter)', 'xtwitter'],
  'x.com': ['X (Twitter)', 'xtwitter'],
};

const playIcon = () =>
  h('svg', { viewBox: '0 0 24 24', width: '56', height: '56', ariaHidden: 'true', className: ['embed__icon'] }, [
    h('circle', { cx: '12', cy: '12', r: '12' }),
    h('path', { d: 'M9.5 7.5v9l7-4.5z' }),
  ]);

export default defineHastPlugin({
  name: 'field-notes-embeds',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const link = onlyChild(node, 'a');
      if (!link) return;

      const href = String(link.properties.href ?? '');
      let url: URL;
      try { url = new URL(href); } catch { return; }   // relative links (/field-notes/...) are not embeds
      const label = textOf(link).trim();
      const title = label && label !== href ? label : '';

      const video = videoFor(url);
      if (video) {
        const name = title || `${video.provider} video`;
        ctx.replaceNode(node, h('div', { className: ['embed', 'embed--video'], dataPlayer: video.player, dataTitle: name }, [
          h('a', { href, className: ['embed__play'], ariaLabel: `Play video: ${name}` }, [
            playIcon(),
            h('span', { className: ['embed__title'] }, [text(name)]),
            h('span', { className: ['embed__note'] }, [text(`${video.provider} · loads when you press play`)]),
          ]),
        ]));
        return;
      }

      const social = SOCIAL[url.hostname.replace(/^www\./, '')];
      if (social) {
        const [site, iconId] = social;
        ctx.replaceNode(node, h('p', { className: ['embed-link'] }, [
          h('a', { href, rel: ['noopener'], target: '_blank' }, [
            icon(iconId),
            h('span', {}, [
              h('strong', {}, [text(title || `View on ${site}`)]),
              h('small', {}, [text(`${site} · opens in a new tab`)]),
            ]),
          ]),
        ]));
      }
    },
  },
});
