// Fills in the Twitch page from theCloud: live status (swaps Now Playing for the On Air board),
// theMainframe ranking, VODs and clips. Everything here is progressive: without data the page
// keeps its offline content and shows short "find it on Twitch" fallbacks.
import {
  getLive, getVods, getClips, getRanking, snapshotUrl, boxArt,
  vodDuration, clipDuration, sized, shortDate, clockTime, uptime, cleanTitle,
  type LiveStream, type Vod, type Clip, type RankItem, type SnapshotMin,
} from '../lib/twitch';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

// Escape text before putting it in innerHTML (titles come from Twitch, so treat them as untrusted)
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// ---------- 01 On air ----------

function showLive(live: LiveStream) {
  const band = $('#on-air');
  const np = $('#now-playing');
  if (!band) return;
  band.hidden = false;
  if (np) np.hidden = true; // only one h1 / hero at a time

  // Ticket text. textContent never parses HTML, so Twitch titles are safe here without esc()
  const set = (k: string, v: string) => { const el = $(`[data-live="${k}"]`, band); if (el) el.textContent = v; };
  set('title', cleanTitle(live.title));
  set('game', live.game_name || 'Just chatting');
  set('start', clockTime(live.started_at));
  set('viewers', String(live.viewer_count));
  const art = $<HTMLImageElement>('[data-live="boxart"]', band);
  if (art && live.box_art_url) { art.src = boxArt(live.box_art_url); art.alt = ''; art.hidden = false; }

  // Uptime clock: the only thing that ticks, computed in the browser from started_at
  const up = $('[data-uptime]', band)!;
  const tick = () => { up.textContent = uptime(live.started_at); };
  tick();
  setInterval(tick, 1000);

  // Screen tile shows the current frame; the strip holds the earlier ones and replays them in the screen
  const img = $<HTMLImageElement>('[data-screen-img]', band)!;
  const state = $('[data-screen-state]', band)!;
  const back = $<HTMLButtonElement>('[data-screen-back]', band)!;
  const snaps = [...band.querySelectorAll<HTMLButtonElement>('[data-snap]')];
  // The current frame comes straight from Twitch (live-data's thumbnail_url), so it's right even before
  // theCloud's snapshot updater has run. theCloud's 0min.jpg is only the fallback.
  const nowUrl = live.thumbnail_url ? `${live.thumbnail_url}${live.thumbnail_url.includes('?') ? '&' : '?'}t=${Date.now()}` : snapshotUrl(0);
  const urls = new Map<SnapshotMin, string>([[0, nowUrl]]);
  snaps.forEach((b) => {
    const min = Number(b.dataset.snap) as SnapshotMin;
    urls.set(min, snapshotUrl(min));
    const thumb = $<HTMLImageElement>('[data-snap-img]', b)!;
    thumb.src = urls.get(min)!;
    thumb.onerror = () => b.closest('li')?.remove(); // theCloud hasn't captured that one yet
    b.addEventListener('click', () => show(min));
  });
  const show = (min: SnapshotMin) => {
    img.src = urls.get(min)!;
    img.alt = min ? `Snapshot of the stream from ${min} minutes ago` : 'Live snapshot of the stream';
    snaps.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.snap) === min)));
    state.innerHTML = min ? `&#8634; Replay -${String(min).padStart(2, '0')}:00` : '&#9679; Live';
    state.style.background = min ? 'var(--chrome)' : '';
    back.hidden = !min;
  };
  back.addEventListener('click', () => { show(0); snaps[0]?.focus(); });
  show(0);
}

// ---------- 02 theMainframe ranking ----------

function showRanking(rows: RankItem[] | null) {
  const list = $('[data-ranking]');
  if (!list) return;
  // null: couldn't reach theCloud. []: it answered, but the ranking only counts viewers active in the past month
  if (!rows?.length) {
    list.innerHTML = '';
    const note = $('[data-ranking-note]');
    if (note) note.textContent = rows
      ? 'No operatives on the board yet this month. Chat on stream to get on it!'
      : 'The leaderboard is taking a break. See it on theMainframe.';
    return;
  }
  // Nameplate is decorative (alt=""), the name is what matters. sysname is a file name, so allow only safe characters
  list.innerHTML = rows.slice(0, 3).map((r, i) => {
    const plate = /^[\w-]+$/.test(r.sysname ?? '') ? `<img src="/assets/twitch/nameplates/${r.sysname}.webp" alt="" width="600" height="150" loading="lazy">` : '';
    return `<li class="tw-op">
      <div class="tw-op__np">${plate}<span class="tw-op__rank"><span class="tg-sr">Rank </span>${String(i + 1).padStart(2, '0')}</span></div>
      <div class="tw-op__info"><span class="tw-op__lv"><small>LV</small>${r.level}</span><b class="tw-op__name">${esc(r.twitch_display_name)}</b><span class="tw-op__title">${esc(r.equipped_title ?? '')}</span></div>
    </li>`;
  }).join('');
}

// ---------- 03 VODs ----------

function showVods(vods: Vod[]) {
  const track = $('[data-vods]');
  if (!track) return;
  if (!vods.length) { track.closest('section')?.querySelector<HTMLElement>('.tg-rail__nav')?.setAttribute('hidden', ''); track.remove(); $('[data-vods-empty]')!.hidden = false; return; }
  track.innerHTML = vods.map((v) => `
    <a class="tg-card w-4" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">
      <div class="tg-card__media">${v.thumbnail_url ? `<img src="${esc(sized(v.thumbnail_url, 640, 360))}" alt="" loading="lazy" width="640" height="360">` : ''}<span class="tg-tag tw-dur">${vodDuration(v.duration)}</span></div>
      <div class="tg-card__body"><h3 class="tg-card__title">${esc(v.title)}</h3><span class="tg-card__meta">${shortDate(v.created_at)}<span class="tg-sr"> (opens Twitch)</span></span></div>
    </a>`).join('');
  initRail(track.closest('.tg-rail')!);
}

function initRail(rail: Element) {
  const track = $('.tg-rail__track', rail)!;
  const [prev, next] = rail.querySelectorAll<HTMLButtonElement>('.tg-rail__btn');
  const step = () => (track.firstElementChild?.getBoundingClientRect().width ?? 300) + 16;
  const update = () => {
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
  };
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: smooth }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: smooth }));
  track.addEventListener('scroll', update, { passive: true });
  update();
}

// ---------- 04 Clips ----------

function showClips(clips: Clip[]) {
  const grid = $('[data-clips]');
  if (!grid) return;
  const top = [...clips].sort((a, b) => b.view_count - a.view_count).slice(0, 5);
  if (!top.length) { grid.remove(); $('[data-clips-empty]')!.hidden = false; return; }
  grid.innerHTML = top.map((c, i) => `
    <a class="tg-tile tg-tile--media tw-clip ${i === 0 ? 'tw-clip--big s-6 r-4' : 's-3 r-2'}" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">
      <img src="${esc(c.thumbnail_url)}" alt="" loading="lazy">
      <span class="tw-rank" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <span class="tw-cdur">${clipDuration(c.duration)}</span>
      <div class="tg-tile__body"><b><span class="tg-sr">Number ${i + 1}: </span>${esc(c.title)}</b><span class="meta"><span class="dot">${c.view_count.toLocaleString('en-US')}</span> views<span class="tg-sr"> (opens Twitch)</span></span></div>
    </a>`).join('');
}

// ---------- 05 History footage: pause control, paused under reduced motion ----------

function initFootage() {
  const video = $<HTMLVideoElement>('[data-footage]');
  const btn = $<HTMLButtonElement>('[data-footage-btn]');
  if (!video || !btn) return;
  const set = (playing: boolean) => {
    btn.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    btn.firstElementChild!.textContent = playing ? 'II' : '▶';
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); set(false); }
  btn.addEventListener('click', () => { if (video.paused) { video.play(); set(true); } else { video.pause(); set(false); } });
}

// ---------- go ----------

initFootage();
// The four requests run at the same time; each section fills in as soon as its own data arrives
const livePromise = getLive();
livePromise.then((live) => { if (live) showLive(live); });
getRanking().then(showRanking);
// While live, Twitch already lists the current broadcast as a VOD, with a broken "processing" thumbnail.
// Drop it: anything started at or after the live stream, or with no real thumbnail yet.
Promise.all([livePromise, getVods()]).then(([live, vods]) => {
  const since = live ? Date.parse(live.started_at) : Infinity;
  showVods(vods.filter((v) => Date.parse(v.created_at) < since && v.thumbnail_url && !v.thumbnail_url.includes('404_processing')));
});
getClips().then(showClips);
