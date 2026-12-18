// Plays back the chat boxes made by src/lib/markdown/rehype-chat-replays.ts.
// The page already holds the full transcript, so this only enhances it:
// - when a box scrolls into view, its lines appear one at a time, like live chat
// - real gaps between messages are shortened (a quarter of the real time, between 0.4 and 1.8 s)
// - a button in the box header pauses, resumes and replays
// - screen readers get a hidden copy of the full list, and people who turn off motion just see the transcript

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setup(box: HTMLElement) {
  const log = box.querySelector<HTMLOListElement>('.chat__log');
  const head = box.querySelector<HTMLElement>('.chat__head');
  if (!log || !head) return;
  const lines = [...log.querySelectorAll<HTMLLIElement>('.chat__line')];

  // Screen readers read this copy all at once; the animated list is for eyes only.
  const copy = log.cloneNode(true) as HTMLOListElement;
  copy.className = 'tg-sr';
  copy.removeAttribute('tabindex');
  log.after(copy);
  log.setAttribute('aria-hidden', 'true');
  log.removeAttribute('tabindex');
  log.removeAttribute('aria-label');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chat__btn';
  head.append(button);

  let next = 0;                          // index of the next line to show
  let timer: number | undefined;
  const label = (text: string) => { button.textContent = text; };

  const show = (i: number) => {
    lines[i].classList.remove('is-pending');
    log.scrollTop = log.scrollHeight;    // stick to the newest message, like Twitch
  };

  const step = () => {
    show(next);
    next += 1;
    if (next >= lines.length) { timer = undefined; label('↻ Replay'); return; }
    const gap = Number(lines[next].dataset.t) - Number(lines[next - 1].dataset.t);
    timer = window.setTimeout(step, Math.min(1800, Math.max(400, gap * 250)));
  };

  const play = () => {
    if (next >= lines.length) {          // finished: start over
      lines.forEach((li) => li.classList.add('is-pending'));
      next = 0;
    }
    label('❚❚ Pause');
    step();
  };
  const pause = () => { window.clearTimeout(timer); timer = undefined; label('▶ Play'); };

  button.addEventListener('click', () => (timer ? pause() : play()));

  // Start empty, then play once the box is mostly on screen.
  lines.forEach((li) => li.classList.add('is-pending'));
  label('▶ Play');
  const seen = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    seen.disconnect();
    if (!timer && next === 0) play();
  }, { threshold: 0.6 });
  seen.observe(box);
}

if (!reduceMotion) document.querySelectorAll<HTMLElement>('.chat[data-replay]').forEach(setup);
