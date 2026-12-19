const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

export function initRail(rail: Element) {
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