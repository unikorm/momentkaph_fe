/**
 * Full-size photo viewer for a gallery grid, on a native modal <dialog>.
 *
 * The browser does most of the work: the dialog keeps focus inside, closes on Esc or
 * the phone's back gesture, and the slides are a scroll-snap strip, so swiping needs
 * no code.
 */
const dialog = document.querySelector('#viewer');
const strip = dialog.querySelector('.viewer-strip');
const counter = dialog.querySelector('.viewer-counter');
const [prev, next] = ['.viewer-prev', '.viewer-next'].map((s) => dialog.querySelector(s));

const PHOTO_NAME = 'viewer-photo';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Grid buttons in reading order; the slide at index i shows openers[i]. */
let openers = [];
let current = 0;

/** Call after every grid render. Slides are only built once the viewer is opened. */
export function wireViewer(buttons) {
  openers = buttons;
  strip.replaceChildren();
  openers.forEach((button, i) => button.addEventListener('click', () => open(i)));
}

export function closeViewer() {
  if (dialog.open) dialog.close();
}

function open(index) {
  if (!strip.children.length) strip.append(...openers.map(slide));

  const from = openers[index].querySelector('img');
  const to = strip.children[index].querySelector('img');
  const show = () => {
    dialog.showModal();
    goTo(index, 'instant');
    setCurrent(index);
  };

  if (!document.startViewTransition || reducedMotion.matches) {
    show();
    return;
  }

  // Grow the thumbnail into the full-size photo: same name, before and after.
  from.style.viewTransitionName = PHOTO_NAME;
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = '';
    to.style.viewTransitionName = PHOTO_NAME;
    show();
  });
  transition.finished.finally(() => {
    to.style.viewTransitionName = '';
  });
}

function slide(button) {
  const img = button.querySelector('img').cloneNode();
  img.sizes = '100vw';

  const el = document.createElement('div');
  el.className = 'viewer-slide';
  el.append(img);
  return el;
}

function goTo(index, behavior = reducedMotion.matches ? 'instant' : 'smooth') {
  strip.scrollTo({ left: index * strip.clientWidth, behavior });
}

function setCurrent(index) {
  current = index;
  counter.textContent = `${index + 1} / ${openers.length}`;
  prev.disabled = index === 0;
  next.disabled = index === openers.length - 1;
}

// Arrows, keys and swipes all end up as scrolling, so the position is the only state.
strip.addEventListener(
  'scroll',
  () => {
    if (!dialog.open || !strip.clientWidth) return;
    const index = Math.round(strip.scrollLeft / strip.clientWidth);
    if (index !== current && openers[index]) setCurrent(index);
  },
  { passive: true }
);

prev.addEventListener('click', () => goTo(current - 1));
next.addEventListener('click', () => goTo(current + 1));

// closedby="any" can't do this: the dialog covers the screen, so nothing is outside it.
strip.addEventListener('click', (event) => {
  if (event.target.tagName !== 'IMG') closeViewer();
});

// On window, because an arrow button that has just become disabled drops the focus to <body>.
window.addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || !dialog.open) return;
  event.preventDefault();
  if (openers[current + step]) goTo(current + step);
});

// Rotating the phone changes the slide width: stay on the same photo.
window.addEventListener('resize', () => {
  if (dialog.open) goTo(current, 'instant');
});

// Leave the visitor at the photo they were last looking at, not the one they opened.
dialog.addEventListener('close', () => openers[current]?.focus());

// Safari before 26.2 has no command="close".
if (!('command' in HTMLButtonElement.prototype)) {
  dialog.querySelector('[command="close"]').addEventListener('click', closeViewer);
}
