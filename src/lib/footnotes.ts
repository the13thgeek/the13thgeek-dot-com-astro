// Numbered glossary footnotes for case-study stories.
// In a story's Markdown, write a niche word as a link with a `term:` address:
//   Pull a [gacha](term:gacha) with [channel points](term:channel-points).
// Each one becomes the word plus a small numbered marker (¹ ²…) that jumps to a definition list at
// the end of the story, with a ↩ link back. Numbers follow the order the words appear.
// Mark only the FIRST use on a page. Definitions live in src/data/glossary.ts.
// Same idea as the Profile asterisk, but numbered because there can be several.
import { getTerm, type GlossaryEntry } from '../data/glossary';

// Rendered Markdown turns [word](term:key) into <a href="term:key">word</a>
const TERM_LINK = /<a href="term:([a-z0-9-]+)">(.*?)<\/a>/g;

export interface Footnote extends GlossaryEntry { key: string; n: number }

/** Swaps term links in rendered HTML for markers, and returns the notes in marker order. */
export function addFootnotes(html: string): { html: string; notes: Footnote[] } {
  const notes: Footnote[] = [];
  const out = html.replace(TERM_LINK, (_, key: string, label: string) => {
    let note = notes.find((x) => x.key === key);
    const first = !note;
    if (!note) notes.push((note = { ...getTerm(key), key, n: notes.length + 1 }));
    // Only the first marker for a word gets the id the ↩ link returns to
    const id = first ? ` id="fnref-${key}"` : '';
    return `${label}<sup class="tg-fn"><a href="#fn-${key}"${id}><span class="tg-sr">definition </span>${note.n}</a></sup>`;
  });
  return { html: out, notes };
}
