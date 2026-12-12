import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getAllFieldNotes } from '../lib/fieldNotes';

// Field Notes RSS feed, built once at build time like every other page.
// Feed readers (Feedly, NetNewsWire...) poll /rss.xml and show new posts.
// Each item is a summary plus a link back to the post, so people still read it on the site.

// Excerpts were made from the Markdown, so they can start with "> " or carry _italics_.
// Strip those marks so feed readers show plain text.
const plain = (text: string) =>
  text
    .replace(/^>\s*/gm, '')
    .replace(/[*_`#]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim();

export const GET: APIRoute = async (context) => {
  const notes = await getAllFieldNotes();

  return rss({
    title: 'the13thgeek · Field Notes',
    description: 'Builds, conventions, streams and whatever else I am up to.',
    // context.site is the `site` value from astro.config (https://the13thgeek.com).
    // The `!` tells TypeScript "trust me, it's set": site is typed URL | undefined because it's optional in the config.
    site: context.site!,
    items: notes.map((note) => ({
      title: note.data.title,
      pubDate: note.data.pubDate,
      description: plain(note.data.description ?? note.data.excerpt ?? ''),
      link: `/field-notes/${note.id}/`,
      categories: note.data.categories,
    })),
    customData: '<language>en-ca</language>',
    // Pretty XML, same idea as compressHTML: false.
    trailingSlash: true,
  });
};
