import { getCollection, type CollectionEntry } from 'astro:content';

export type FieldNote = CollectionEntry<'field-notes'>;

/**
 * Get all field notes sorted by publication date (newest first)
 */
export async function getAllFieldNotes(): Promise<FieldNote[]> {
  const notes = await getCollection('field-notes', (n) => !n.data.draft);
  return notes.sort((a, b) => 
    b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
}

/**
 * Get the latest N field notes
 * @param count - Number of posts to return (default: 3)
 */
export async function getLatestFieldNotes(count: number = 3): Promise<FieldNote[]> {
  const allNotes = await getAllFieldNotes();
  return allNotes.slice(0, count);
}

/**
 * Get field notes by category
 * @param category - Category name to filter by
 */
export async function getFieldNotesByCategory(category: string): Promise<FieldNote[]> {
  const allNotes = await getAllFieldNotes();
  return allNotes.filter(note => 
    note.data.categories.some(cat => 
      cat.toLowerCase() === category.toLowerCase()
    )
  );
}

/**
 * Get field notes by tag
 * @param tag - Tag name to filter by
 */
export async function getFieldNotesByTag(tag: string): Promise<FieldNote[]> {
  const allNotes = await getAllFieldNotes();
  return allNotes.filter(note => 
    note.data.tags.some(t => 
      t.toLowerCase() === tag.toLowerCase()
    )
  );
}

/**
 * Get all unique categories from field notes
 */
export async function getAllCategories(): Promise<string[]> {
  const allNotes = await getAllFieldNotes();
  const categories = new Set<string>();
  
  allNotes.forEach(note => {
    note.data.categories.forEach(cat => categories.add(cat));
  });
  
  return Array.from(categories).sort();
}

/**
 * Get all unique tags from field notes
 */
export async function getAllTags(): Promise<string[]> {
  const allNotes = await getAllFieldNotes();
  const tags = new Set<string>();
  
  allNotes.forEach(note => {
    note.data.tags.forEach(tag => tags.add(tag));
  });
  
  return Array.from(tags).sort();
}

/**
 * Format a date for display
 * @param date - Date to format
 * @param style - Date format style ('full', 'long', 'medium', 'short')
 */
export function formatDate(date: Date, style: 'full' | 'long' | 'medium' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: style
  }).format(date);
}

/**
 * Convert a string to a URL-friendly slug
 * @param text - Text to slugify
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
// ---------------------------------------------------------------------------
// Topics (categories) for the Field Notes filters
// ---------------------------------------------------------------------------

/**
 * Display names for categories. Old posts spell some of them differently
 * (e.g. "(mis)adventures"), so we match case-insensitively and show this spelling.
 * A topic listed here with no posts yet still gets a page, with the "Nothing here yet" empty state.
 */
export const TOPICS: string[] = [
  'Journal',
  'Events',
  'Cool Stuff',
  'Lost Chronicles',
  'Toy Photography',
  'Tech Blog',
  '(Mis)Adventures',
];

/** One filter chip: the name shown, its URL slug, and how many posts it has. */
export interface Topic {
  name: string;
  slug: string;
  count: number;
}

/** "Cool Stuff" -> "Cool Stuff", "(mis)adventures" -> "(Mis)Adventures"; unknown ones pass through. */
function displayName(raw: string): string {
  return TOPICS.find((t) => t.toLowerCase() === raw.trim().toLowerCase()) ?? raw.trim();
}

/** A post's categories with clean names and no duplicates (one post lists "Journal" twice). */
export function categoriesOf(note: FieldNote): string[] {
  return [...new Set(note.data.categories.map(displayName))];
}

/** The first category is the one shown on the card's tag. */
export function primaryCategory(note: FieldNote): string | undefined {
  return categoriesOf(note)[0];
}

/** Every topic with its post count, in TOPICS order, then any unlisted ones alphabetically. */
export async function getTopics(): Promise<Topic[]> {
  const notes = await getAllFieldNotes();
  const counts = new Map<string, number>(TOPICS.map((t) => [t, 0]));
  for (const note of notes) {
    for (const cat of categoriesOf(note)) counts.set(cat, (counts.get(cat) ?? 0) + 1);
  }
  const extra = [...counts.keys()].filter((k) => !TOPICS.includes(k)).sort();
  return [...TOPICS, ...extra].map((name) => ({ name, slug: slugify(name), count: counts.get(name) ?? 0 }));
}

/** Posts in one topic, newest first. */
export async function getNotesInTopic(topic: string): Promise<FieldNote[]> {
  const notes = await getAllFieldNotes();
  return notes.filter((note) => categoriesOf(note).includes(topic));
}

export const noteHref = (note: FieldNote) => `/field-notes/${note.id}/`;
export const topicHref = (slug: string) => `/field-notes/category/${slug}/`;
