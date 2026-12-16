import {
  getLive,
  type LiveStream
} from '../lib/twitch';

const live = await getLive();
if (live) {
  document.querySelector('.tg-header')?.setAttribute('data-live', '');
  document.querySelector('.data-live-sr')?.setAttribute('hidden', 'false');
}