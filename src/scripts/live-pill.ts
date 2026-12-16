import { getLive } from '../lib/twitch';

const live = await getLive();
if (live) {
  document.querySelector('.tg-header')?.setAttribute('data-live', '');
  var el = document.querySelector('[data-live-sr]');
  el.hidden = false;
}