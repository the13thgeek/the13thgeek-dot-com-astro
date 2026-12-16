import {
  getLive, snapshotUrl, cleanTitle, 
  type LiveStream
} from '../lib/twitch';

function showLive(live: LiveStream) {
  const offlineEls = document.querySelectorAll<HTMLElement>('[data-twitch="offline"]');
  offlineEls.forEach((el) => el.hidden = true);
  const liveEls = document.querySelectorAll<HTMLElement>('[data-twitch="live"]');
  liveEls.forEach((el) => el.hidden = false);
  const img = document.querySelector<HTMLImageElement>('[data-twitch="live"] img');
  if (img) {
    if(!live.thumbnail_url) {
      img.src = snapshotUrl(0);
      img.alt = 'Live snapshot of the stream';
    } else {
      img.src = `${live.thumbnail_url}${live.thumbnail_url.includes('?') ? '&' : '?'}t=${Date.now()}`;
      img.alt = `Live snapshot of the stream: ${live.title}`;
    }
  }
  const titleEl = document.querySelector<HTMLElement>('[data-live="title"]');
  if (titleEl) titleEl.textContent = cleanTitle(live.title);
  const gameEl = document.querySelector<HTMLElement>('[data-live="game"]');
  if (gameEl) gameEl.textContent = live.game_name || 'Just chatting';
}

// ---------- go ----------
const live = await getLive();
if (live) showLive(live);