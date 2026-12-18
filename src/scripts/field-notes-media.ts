// Field note extras, made by the Markdown plugins in src/lib/markdown:
// 1. Video tiles: swap the tile for the real player on click (nothing loads from YouTube/Vimeo before that).
// 2. Gallery zoom: open a gallery photo full size in a <dialog>, with its alt text and caption.
// Both only enhance: without JavaScript the video tile is a plain link and gallery photos stay as they are.

// 1. Click-to-load videos
document.querySelectorAll<HTMLElement>('.embed--video[data-player]').forEach((tile) => {
  tile.querySelector('.embed__play')?.addEventListener('click', (event) => {
    event.preventDefault(); // don't follow the link to YouTube
    const iframe = document.createElement('iframe');
    iframe.src = tile.dataset.player!;
    iframe.title = tile.dataset.title ?? 'Video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    tile.replaceChildren(iframe);
    iframe.focus();
  });
});

// 2. Gallery zoom. One <dialog> for the whole page, filled with whichever photo was clicked.
// <dialog> gives us Esc to close, focus moving in and back out, and a backdrop, for free.
const zoomButtons = document.querySelectorAll<HTMLButtonElement>('.gallery__zoom');
if (zoomButtons.length) {
  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML = `
    <button type="button" class="lightbox__close" aria-label="Close">
      <svg width="24" height="24" aria-hidden="true"><use href="/assets/global/icons.svg?id=68#close"></use></svg>
    </button>
    <figure><img alt="" /><figcaption></figcaption></figure>`;
  document.body.append(dialog);

  const img = dialog.querySelector('img')!;
  const caption = dialog.querySelector('figcaption')!;
  dialog.querySelector('.lightbox__close')!.addEventListener('click', () => dialog.close());
  // A click on the dark backdrop (the dialog itself, not the photo) closes it too
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  zoomButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const thumb = button.querySelector('img')!;
      img.src = thumb.currentSrc || thumb.src;
      img.alt = thumb.alt;
      const text = button.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
      caption.textContent = text;
      caption.hidden = !text;
      dialog.showModal();
    });
  });
}
