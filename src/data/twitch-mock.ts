// Sample theCloud responses for the dev-only ?twitch=live / ?twitch=offline mock (see lib/twitch.ts).
// Only imported when the mock is on. Thumbnails reuse local images so it works offline.
import type { Clip, LiveStream, RankItem, Vod } from '../lib/twitch';

const thumb = '/assets/twitch/mock/live-now.webp?%{width}x%{height}';
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
const days = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

export const live: LiveStream = {
  title: 'Piranha Plant Parade | !request !checkin',
  game_name: 'Super Mario Bros. Wonder',
  viewer_count: 23,
  started_at: ago(84),
  thumbnail_url: thumb,
};

const vodTitles = ['Friday night stream', 'Season 4 premiere', 'Horror night', 'Rhythm Saturday', 'Co-op chaos', 'Model kit build-along'];
export const vods: Vod[] = vodTitles.map((title, i) => ({
  id: `v${i}`, title, url: 'https://twitch.tv/the13thgeek', created_at: days(i * 3 + 1),
  duration: ['3h12m40s', '2h48m10s', '4h1m22s', '2h15m5s', '1h58m47s', '3h30m0s'][i],
  thumbnail_url: i % 2 ? '/assets/twitch/mock/live-5m.webp?%{width}x%{height}' : thumb, view_count: 40 - i * 4,
}));

const clipTitles = ['The Goomba conga line nobody asked for', 'Jump scare, chair, floor', 'Season 3 overlay reveal', 'Piranha plant betrayal', 'Perfect run, then chat', 'Dad joke speedrun'];
export const clips: Clip[] = clipTitles.map((title, i) => ({
  id: `c${i}`, title, url: 'https://twitch.tv/the13thgeek', created_at: days(i * 9 + 2),
  duration: [42, 28, 55, 19, 37, 24][i], thumbnail_url: i % 2 ? '/assets/twitch/mock/live-10m.webp' : '/assets/twitch/mock/live-now.webp',
  view_count: [2418, 1907, 1226, 980, 744, 512][i],
}));

export const ranking: RankItem[] = [
  ['pixelpal', 42], ['morphin_mo', 39], ['chibivolt', 35], ['nyan_ranger', 31], ['gate13', 28],
].map(([twitch_display_name, level]) => ({ twitch_display_name: String(twitch_display_name), level: Number(level), twitch_avatar: '' }));
