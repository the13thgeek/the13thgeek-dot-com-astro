// Talking to theCloud from the browser (the Twitch page and Home's Twitch tile).
// theCloud holds the Twitch credentials and decides which channel to check; this file only knows its responses.
//
// Dev-only mock: on `npm run dev`, add ?twitch=live or ?twitch=offline to the URL to fake the LIVE STATUS
// (and the live snapshots). VODs, clips and theMainframe ranking always come from theCloud, so they show
// real data in both states; if theCloud isn't reachable they fall back to sample data. In production builds `import.meta.env.DEV` is false, so the URL parameter
// does nothing, unless PUBLIC_TWITCH_MOCK=true is set for a local `astro build && astro preview` test.
// The deploy workflow never sets it.

/** What theCloud's /twitch/live-data returns while live (a subset of Twitch's "stream" object). */
export interface LiveStream {
  title: string;
  game_name: string;
  viewer_count: number;
  started_at: string;      // ISO date
  thumbnail_url: string;
  game_id?: string;
  box_art_url?: string;    // added by theCloud from Twitch's /helix/games (contains {width}x{height}); no box art without it
}

/** One past broadcast (Twitch "video", type archive). */
export interface Vod {
  id: string;
  title: string;
  url: string;
  created_at: string;
  duration: string;        // Twitch format, e.g. "3h12m40s"
  thumbnail_url: string;   // contains %{width}x%{height}
  view_count: number;
}

/** One clip. */
export interface Clip {
  id: string;
  title: string;
  url: string;
  created_at: string;
  duration: number;        // seconds
  thumbnail_url: string;
  view_count: number;
}

/** One row of theMainframe's ranking. Only the fields we show. */
export interface RankItem {
  twitch_display_name: string;
  level: number;
  twitch_avatar: string;
  sysname: string;                   // equipped nameplate = file name in /assets/twitch/nameplates/
  active_nameplate: string;          // nameplate's display name
  equipped_title?: string | null;    // custom titles aren't in theMainframe yet; shown when they arrive
}

type MockMode = 'live' | 'offline';

/** Which mock is on, if any. Always null in production. */
export function mockMode(): MockMode | null {
  if (!import.meta.env.DEV && import.meta.env.PUBLIC_TWITCH_MOCK !== 'true') return null;
  const m = new URLSearchParams(location.search).get('twitch');
  return m === 'live' || m === 'offline' ? m : null;
}

// A generic: cloudPost<Vod[]>(...) promises a Vod[]. T is filled in by whoever calls it.
async function cloudPost<T>(path: string, body?: object): Promise<T | null> {
  const base = import.meta.env.PUBLIC_CLOUD_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'x-api-key': import.meta.env.PUBLIC_CLOUD_API_KEY, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(8000), // a hung theCloud counts as down after 8s, so skeletons don't pulse forever
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data ?? null) as T | null;
  } catch {
    return null; // theCloud unreachable or blocked: callers show their fallback
  }
}

async function mock() {
  // Loaded only when the mock is on, so the sample data never reaches production bundles
  return import('../data/twitch-mock');
}

// Shared live data
let livePromise: Promise<LiveStream | null> | null = null;

export function getLive(): Promise<LiveStream | null> {
  return livePromise ??= (livePromise = fetchLive());
}

async function fetchLive(): Promise<LiveStream | null> {
  const m = mockMode();

  if (m) return m === 'live' ? (await mock()).live : null;

  const KEY = 'tg:live';
  const TTL = 3 * 60 * 1000;
  
  try {
    const cached = sessionStorage.getItem(KEY);
    if(cached) {
      const saved = JSON.parse(cached) as { at: number; data: LiveStream | null };
      if (Date.now() - saved.at < TTL) return saved.data; 
    }
  } catch { }

  const data = await cloudPost<LiveStream>('/twitch/live-data');
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }));
  } catch { }

  return data;
}

export async function getVods(): Promise<Vod[]> {
  const real = await cloudPost<Vod[]>('/twitch/live-vods');
  if (real === null && mockMode()) return (await mock()).vods;
  return real ?? [];
}

export async function getClips(): Promise<Clip[]> {
  const real = await cloudPost<Clip[]>('/twitch/live-clips');
  if (real === null && mockMode()) return (await mock()).clips;
  return real ?? [];
}

/** Top 3 by EXP. [] = theCloud answered but nobody was active this past month; null = theCloud unreachable. */
export async function getRanking(): Promise<RankItem[] | null> {
  const real = await cloudPost<RankItem[]>('/mainframe/ranking', { rank_type: 'exp', items_to_show: 3 });
  if (real === null && mockMode()) return (await mock()).ranking;
  return real;
}

/** Minutes ago of each snapshot theCloud keeps. 0 is the current frame (the screen tile). */
export type SnapshotMin = 0 | 5 | 10 | 15 | 20;
/** The earlier ones, shown on the On Air timeline strip. If theCloud keeps more (15, 20), add them here and to SnapshotMin. */
export const EARLIER_SNAPSHOTS = [5, 10, 15, 20] as const satisfies readonly SnapshotMin[];

/** theCloud's rolling live snapshots. Public files, no key needed. */
export function snapshotUrl(minutesAgo: SnapshotMin): string {
  if (mockMode()) return `/assets/twitch/mock/live-${minutesAgo === 0 ? 'now' : `${minutesAgo}m`}.webp`;
  return `${import.meta.env.PUBLIC_CLOUD_URL}/twitch-live/${minutesAgo}min.jpg?t=${Date.now()}`;
}

// ---- small formatters ----

/** "3h12m40s" -> "3:12:40" */
export function vodDuration(d: string): string {
  const h = /(\d+)h/.exec(d)?.[1] ?? '0';
  const m = /(\d+)m/.exec(d)?.[1] ?? '0';
  const s = /(\d+)s/.exec(d)?.[1] ?? '0';
  const pad = (n: string) => n.padStart(2, '0');
  return h !== '0' ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** 42.3 -> "0:42" */
export function clipDuration(sec: number): string {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const sized = (url: string, w: number, h: number) =>
  url.replace(/%?\{width\}/g, String(w)).replace(/%?\{height\}/g, String(h));

export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso));

export const clockTime = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso)).replace(' ', '');

/** Time on air as HH:MM:SS */
export function uptime(startedIso: string): string {
  const t = Math.max(0, Math.floor((Date.now() - new Date(startedIso).getTime()) / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
}

/** Stream titles often carry " | !commands" after a pipe; keep the part before it. */
export const cleanTitle = (t: string) => (t.includes('|') ? t.slice(0, t.indexOf('|')).trim() : t);

/** Box art URL at 2x the 34x46 display size. Twitch gives a template with {width}x{height}. */
export const boxArt = (template: string, w = 68, h = 92) => template.replace('{width}', String(w)).replace('{height}', String(h));
