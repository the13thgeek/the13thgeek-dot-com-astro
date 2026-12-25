// Builds every share card as a JPEG at /og/<name>.jpg (e.g. /og/field-notes/hello-world.jpg).
// An Astro "endpoint": instead of HTML, GET returns a file. getStaticPaths lists every card,
// so a static build writes them all into dist/og/. Pages point at them with BaseLayout's ogImage prop.
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderCard, type CardData } from '../../lib/og';
import { getAllFieldNotes, formatDate } from '../../lib/fieldNotes';
import { getProjectsWithPages } from '../../lib/projects';

export const getStaticPaths = (async () => {
  // Fixed cards: the site default (Home, Profile, Accessibility, 404) and one per section landing.
  const fixed: { card: string; data: CardData }[] = [
    { card: 'default', data: { theme: 'home', variant: 'portrait', kicker: '@the13thgeek', title: 'Full-Stack Developer', highlight: '& Designer', url: 'the13thgeek.com' } },
    { card: 'projects', data: { theme: 'projects', kicker: 'Projects', title: 'Things I build, for work and for fun', url: 'the13thgeek.com/projects', image: '/assets/projects/themainframe.webp', imagePosition: 'center' } },
    { card: 'field-notes', data: { theme: 'field-notes', kicker: 'Field Notes', title: 'Notes from the field: code, games and life', url: 'the13thgeek.com/field-notes', image: '/assets/field-notes/twitch-overlay-update-featured.webp' } },
    { card: 'twitch', data: { theme: 'twitch', kicker: 'Twitch · Variety streams', title: 'Come hang out on stream', url: 'the13thgeek.com/twitch', image: '/assets/home/gaming-default.webp' } },
  ];

  const notes = (await getAllFieldNotes()).map((note) => ({
    card: `field-notes/${note.id}`,
    data: {
      theme: 'field-notes',
      kicker: `Field Notes · ${formatDate(note.data.pubDate, 'medium')}`,
      title: note.data.title,
      url: 'the13thgeek.com/field-notes',
      image: note.data.featuredImage,
    } satisfies CardData,
  }));

  const projects = (await getProjectsWithPages()).map((p) => ({
    card: `projects/${p.id}`,
    data: {
      theme: 'projects',
      kicker: `Project · ${p.data.type === 'wip' ? 'In progress' : 'Archive'}`,
      title: p.data.title,
      url: 'the13thgeek.com/projects',
      image: p.data.image,
      imagePosition: 'center',
    } satisfies CardData,
  }));

  return [...fixed, ...notes, ...projects].map(({ card, data }) => ({ params: { card }, props: { data } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const jpg = await renderCard(props.data as CardData);
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
