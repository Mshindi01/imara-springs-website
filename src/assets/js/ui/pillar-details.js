// @ts-check
/**
 * pillar-details.js: the /pillars/ detail area follows the pillars circle.
 *
 *  - The four <article>s share one grid cell (CSS, under html.js), so the area keeps the
 *    height of the tallest one: swapping never makes the page jump.
 *  - On `pillarchange` the old pillar fades out while the new one fades in and rises
 *    8px (700ms, --ease-in-out); then its script tagline writes itself on.
 *  - Inactive pillars are visibility:hidden + inert (out of the tab order and the
 *    accessibility tree).
 *  - While someone hovers or tabs through the area, the circle's timer holds
 *    (a `pillarhold` event on the circle), so the text never changes mid-read.
 *  - Reduced motion: instant swaps, no write-on.
 */
import { writeOn } from '../motion/write-on.js';
import { ease, onceVisible, prefersReduced } from '../motion/tokens.js';

const DURATION = 700;

/** @param {HTMLElement} area */
function setup(area) {
  const articles = /** @type {HTMLElement[]} */ ([...area.querySelectorAll('.pillar-detail')]);
  if (!articles.length) return;
  const circle = document.querySelector('[data-pillar-circle="page"]');

  /** @param {HTMLElement} a */
  const tagline = (a) => /** @type {HTMLElement | null} */ (a.querySelector('[data-write-on]'));

  /** @param {HTMLElement} a @param {boolean} on */
  const setActive = (a, on) => {
    a.classList.toggle('is-active', on);
    a.inert = !on;
  };

  const fromHash = articles.find((a) => `#${a.id}` === location.hash);
  let current = fromHash ?? articles.find((a) => a.classList.contains('is-active')) ?? articles[0];
  articles.forEach((a) => setActive(a, a === current));

  // The first tagline writes on when the area comes into view.
  onceVisible(current, () => {
    const t = tagline(current);
    if (t && !prefersReduced()) writeOn(t, { delay: 200 });
  }, 0.25);

  /** @param {string} slug */
  const show = (slug) => {
    const next = articles.find((a) => a.dataset.pillar === slug);
    if (!next || next === current) return;
    const prev = current;
    current = next;
    articles.forEach((a) => a.getAnimations().forEach((anim) => anim.finish()));
    setActive(next, true);
    setActive(prev, false);

    const t = tagline(next);
    if (prefersReduced()) {
      t?.classList.add('wo-ready');
      return;
    }
    const easing = ease('in-out');
    // The outgoing pillar stays painted while it fades (CSS hides .pillar-detail:not(.is-active)).
    prev.classList.add('is-leaving');
    prev
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: DURATION, easing })
      .finished.catch(() => {})
      .finally(() => prev.classList.remove('is-leaving'));
    next.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: DURATION, easing }
    );
    if (t) writeOn(t, { delay: 350 });
  };

  document.addEventListener('pillarchange', (e) => {
    const { slug } = /** @type {CustomEvent<{ slug: string }>} */ (e).detail ?? {};
    if (slug) show(slug);
  });
  // The circle may not be ready yet when the page opens on #grow: follow the hash too.
  window.addEventListener('hashchange', () => {
    const slug = location.hash.slice(1);
    if (articles.some((a) => a.dataset.pillar === slug)) show(slug);
  });

  // Hold the circle while someone is reading or tabbing through the detail area.
  if (circle) {
    /** @param {string} key @param {boolean} on */
    const hold = (key, on) => circle.dispatchEvent(new CustomEvent('pillarhold', { detail: { key, on } }));
    area.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hold('details-hover', true));
    area.addEventListener('pointerleave', () => hold('details-hover', false));
    area.addEventListener('focusin', () => hold('details-focus', true));
    area.addEventListener('focusout', (e) => !area.contains(/** @type {Node | null} */ (e.relatedTarget)) && hold('details-focus', false));
  }
}

export function init() {
  document.querySelectorAll('[data-pillar-details]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
