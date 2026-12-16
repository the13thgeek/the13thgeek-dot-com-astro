// Plain-language definitions for niche words in case studies.
// In a story's Markdown, link the word to a key here:  [channel points](term:channel-points)
// It becomes a numbered footnote marker with the definition at the end of the story
// (see src/lib/footnotes.ts). Mark only the FIRST use on a page.
// Definitions are dictionary-style, so they're the one place third person is allowed.

export interface GlossaryEntry {
  /** Headword shown in the note (the linked word can be a different form, e.g. "redeems"). */
  word: string;
  /** Part of speech or origin, shown after the headword. */
  meta: string;
  /** One or two short sentences. Plain text. */
  def: string;
}

export const glossary = {
  'tokusatsu': {
    word: 'tokusatsu',
    meta: 'noun · Japanese 特撮, “special filming”',
    def: 'Japanese live-action TV and film built on practical effects: costumed heroes, giant monsters and transforming robots. Power Rangers is its best-known export.',
  },
  'channel-points': {
    word: 'channel points',
    meta: 'noun · Twitch',
    def: 'Twitch’s built-in reward currency. Viewers earn it by watching and chatting, then spend it on rewards the streamer sets up.',
  },
  'redeem': {
    word: 'redeem',
    meta: 'noun · Twitch',
    def: 'A reward that viewers buy with channel points. A streamer can make one trigger anything, from a sound effect to a gacha pull.',
  },
  'gacha': {
    word: 'gacha',
    meta: 'noun · from Japanese capsule-toy machines',
    def: 'A random draw for collectibles, common in mobile games. You don’t choose what you get, and rarer items turn up less often.',
  },
  'firebot': {
    word: 'Firebot',
    meta: 'noun · software',
    def: 'A free, open-source chatbot for Twitch streamers. It reacts to chat commands and channel events, and can call other services.',
  },
  'obs': {
    word: 'OBS',
    meta: 'noun · software',
    def: 'OBS Studio, the free app most streamers use to build and broadcast their stream. A browser source shows a web page on stream as an overlay.',
  },
  'sub-vip': {
    word: 'sub / VIP',
    meta: 'noun · Twitch',
    def: 'A sub (subscriber) pays monthly to support a channel. A VIP is a viewer the streamer has given a special badge, usually a regular.',
  },
  'splatfest': {
    word: 'Splatfest',
    meta: 'noun · Splatoon',
    def: 'Splatoon’s recurring team event. Players pick a side on a silly question and battle for their team over a weekend.',
  },
  'lurking': {
    word: 'lurking',
    meta: 'verb · streaming slang',
    def: 'Watching a stream quietly without chatting. Lurkers still count as viewers, and streamers love them.',
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;

export function getTerm(key: string): GlossaryEntry {
  const entry = (glossary as Record<string, GlossaryEntry>)[key];
  // Fail the build on a typo instead of shipping a broken link
  if (!entry) throw new Error(`Unknown glossary term "${key}". Add it to src/data/glossary.ts.`);
  return entry;
}
