// @ts-check
/**
 * carousel.js: our own carousel (no library).
 *  - "slide": the native scroll-snap track, moved by prev/next/dots with an eased
 *    700ms scroll (rAF, --ease-in-out); swipe = native scrolling.
 *  - "fade": slides stack and crossfade (700ms, --ease-in-out); swipe via pointer events.
 * Dots widen when active, a counter announces the slide (aria-live), arrow keys work
 * when focus is inside, inactive fade slides are inert. No autoplay.
 */
import { ease, easingFn, prefersReduced } from '../motion/tokens.js';

const DURATION = 700;

/** @param {HTMLElement} root */
function setup(root) {
  const mode = root.dataset.carousel === 'fade' ? 'fade' : 'slide';
  const track = /** @type {HTMLElement} */ (root.querySelector('.carousel__track'));
  const slides = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('.carousel__slide')]);
  const controls = /** @type {HTMLElement} */ (root.querySelector('.carousel__controls'));
  const dots = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll('.carousel__dot')]);
  const [prev, next] = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll('.carousel__arrow')]);
  const counter = root.querySelector('[data-current]');
  if (!track || slides.length < 2) return;

  let index = 0;
  controls.hidden = false;
  root.classList.add('is-enhanced');

  const update = (/** @type {number} */ i, announce = true) => {
    index = i;
    dots.forEach((d, n) => (n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    if (counter && announce) counter.textContent = String(i + 1);
    if (mode === 'slide') {
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    }
  };

  /* ── slide mode ─────────────────────────────────────── */
  /** @type {number | undefined} */
  let raf;
  const scrollToSlide = (/** @type {number} */ i) => {
    const target = Math.min(slides[i].offsetLeft - track.offsetLeft, track.scrollWidth - track.clientWidth);
    cancelAnimationFrame(raf ?? 0);
    if (prefersReduced()) {
      track.scrollLeft = target;
      return;
    }
    const from = track.scrollLeft;
    const curve = easingFn(ease('in-out'));
    const start = performance.now();
    root.classList.add('is-animating');
    const step = (/** @type {number} */ now) => {
      const t = Math.min(1, (now - start) / DURATION);
      track.scrollLeft = from + (target - from) * curve(t);
      if (t < 1) raf = requestAnimationFrame(step);
      else root.classList.remove('is-animating');
    };
    raf = requestAnimationFrame(step);
  };

  /* ── fade mode ──────────────────────────────────────── */
  const show = (/** @type {number} */ i) => {
    const old = slides[index];
    const incoming = slides[i];
    if (old === incoming) return;
    slides.forEach((s) => {
      s.classList.toggle('is-active', s === incoming);
      s.inert = s !== incoming;
    });
    if (prefersReduced()) return;
    const easing = ease('in-out');
    old.classList.add('is-leaving');
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION, easing }).finished.finally(() => old.classList.remove('is-leaving'));
    incoming.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: DURATION, easing });
  };

  const go = (/** @type {number} */ i) => {
    const target = (i + slides.length) % slides.length;
    if (mode === 'slide') {
      scrollToSlide(Math.max(0, Math.min(slides.length - 1, i)));
      update(Math.max(0, Math.min(slides.length - 1, i)));
    } else {
      show(target);
      update(target);
    }
  };

  if (mode === 'fade') {
    track.removeAttribute('tabindex'); // stacked slides: nothing scrolls, so no extra tab stop
    slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === 0);
      s.inert = n !== 0;
    });
    // Swipe
    let x = 0;
    track.addEventListener('pointerdown', (e) => (x = e.clientX));
    track.addEventListener('pointerup', (e) => {
      const dx = e.clientX - x;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
  } else {
    // Keep the dots in sync with native scrolling / swiping.
    let ticking = false;
    track.addEventListener(
      'scroll',
      () => {
        if (ticking || root.classList.contains('is-animating')) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const left = track.scrollLeft;
          let nearest = 0;
          slides.forEach((s, n) => {
            if (Math.abs(s.offsetLeft - track.offsetLeft - left) < Math.abs(slides[nearest].offsetLeft - track.offsetLeft - left)) nearest = n;
          });
          if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) nearest = slides.length - 1;
          if (nearest !== index) update(nearest);
        });
      },
      { passive: true }
    );
  }

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
  root.addEventListener('keydown', (e) => {
    const t = /** @type {HTMLElement} */ (e.target);
    if (t.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else return;
    e.preventDefault();
  });

  update(0, false);
}

export function init() {
  document.querySelectorAll('[data-carousel]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
