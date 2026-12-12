// Fills in the Twitch page from theCloud: live status (swaps Now Playing for the On Air board),
// theMainframe ranking, VODs and clips. Everything here is progressive: without data the page
// keeps its offline content and shows short "find it on Twitch" fallbacks.
import {
  getLive, getVods, getClips, getRanking, snapshotUrl,
  vodDuration, clipDuration, sized, shortDate, clockTime, uptime, cleanTitle,
  type LiveStream, type Vod, type Clip, type RankItem,
} from '../lib/twitch';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

// Escape text before putting it in innerHTML (titles come from Twitch, so treat them as untrusted)
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// ---------- 01 On air ----------

/** Break text into lines that fit `perLine` characters, by word, max `maxLines` (the last one ends with …). */
function toLines(text: string, perLine: number, maxLines: number): string[] {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const word = w.length > perLine ? w.slice(0, perLine - 1) + '…' : w;
    if (!cur) cur = word;
    else if ((cur + ' ' + word).length <= perLine) cur += ' ' + word;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = (last.length >= perLine ? last.slice(0, perLine - 1) : last) + '…';
  }
  return lines;
}

function fillFlap(el: HTMLElement, text: string, maxLines: number) {
  const tile = parseFloat(getComputedStyle(el).getPropertyValue('--w')) || 26;
  const perLine = Math.max(6, Math.floor((el.clientWidth + 3) / (tile + 3)));
  let n = 0;
  el.innerHTML = toLines(text, perLine, maxLines)
    .map((line) => `<span class="ln">${[...line].map((ch) => `<i style="--d:${(n++) * 30}ms">${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('')}</span>`)
    .join('');
}

function showLive(live: LiveStream) {
  const band = $('#on-air');
  const np = $('#now-playing');
  if (!band) return;
  band.hidden = false;
  if (np) np.hidden = true; // only one h1 / hero at a time

  const values = {
    title: cleanTitle(live.title),
    game: live.game_name,
    start: clockTime(live.started_at),
    viewers: String(live.viewer_count).padStart(3, '0'),
  };
  const lines = { title: 3, game: 2, start: 1, viewers: 1 } as const;
  // `keyof typeof values` = the union 'title' | 'game' | 'start' | 'viewers'
  const render = () => (Object.keys(values) as (keyof typeof values)[]).forEach((k) => {
    const flap = $(`[data-flap="${k}"]`, band);
    if (flap) fillFlap(flap, values[k], lines[k]);
    const sr = $(`[data-sr="${k}"]`, band);
    if (sr) sr.textContent = values[k];
  });
  render();
  // Re-flow the tiles if the board changes width (rotate phone, resize window)
  let w = 0;
  new ResizeObserver(([e]) => { if (Math.abs(e.contentRect.width - w) > 20) { w = e.contentRect.width; render(); } }).observe($('.oa__board', band)!);

  // Uptime clock
  const up = $('[data-uptime]', band)!;
  const tick = () => { up.textContent = uptime(live.started_at); };
  tick();
  setInterval(tick, 1000);

  // Gate window: live snapshot, with replays of the 5 and 10 minute snapshots
  const img = $<HTMLImageElement>('[data-gate-img]', band)!;
  const state = $('[data-gate-state]', band)!;
  const back = $<HTMLButtonElement>('[data-gate-back]', band)!;
  const deps = [...band.querySelectorAll<HTMLButtonElement>('[data-dep]')];
  const show = (min: 0 | 5 | 10) => {
    img.src = snapshotUrl(min);
    img.alt = min ? `Snapshot of the stream from ${min} minutes ago` : 'Live snapshot of the stream';
    deps.forEach((d) => d.setAttribute('aria-pressed', String(Number(d.dataset.dep) === min)));
    state.innerHTML = min ? `&#8634; Replay -${String(min).padStart(2, '0')}:00` : '&#9679; Live';
    state.style.background = min ? 'var(--chrome)' : '';
    back.hidden = !min;
  };
  deps.forEach((d) => d.addEventListener('click', () => show(Number(d.dataset.dep) as 5 | 10)));
  back.addEventListener('click', () => show(0));
  show(0);
}

// ---------- 02 theMainframe ranking ----------

function showRanking(rows: RankItem[]) {
  const list = $('[data-ranking]');
  if (!list) return;
  if (!rows.length) {
    list.innerHTML = '';
    const note = $('[data-ranking-note]');
    if (note) note.textContent = 'The leaderboard is taking a break. See it on theMainframe.';
    return;
  }
  list.innerHTML = rows.slice(0, 5).map((r, i) =>
    `<li><span class="dot">${String(i + 1).padStart(2, '0')}</span><span class="name">${esc(r.twitch_display_name)}</span><span class="dot">LV ${r.level}</span></li>`).join('');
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
getLive().then((live) => { if (live) showLive(live); });
getRanking().then(showRanking);
getVods().then(showVods);
getClips().then(showClips);
