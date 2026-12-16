import { getLive } from '../lib/twitch';

const live = await getLive();
if (live) {
  document.querySelector('.tg-header')?.setAttribute('data-live', '');
  const el = document.querySelector<HTMLDivElement>('[data-live-sr]');
  if (el) el.hidden = false;
}