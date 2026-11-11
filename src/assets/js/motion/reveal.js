// @ts-check
/**
 * reveal.js: [data-reveal] elements fade in and rise 16px when they scroll into view;
 * children of [data-reveal-stagger] follow each other in 70ms steps (--i).
 * The hidden state lives in motion.css (only under html.js, never with reduced motion).
 */

const SELECTOR = '[data-reveal], [data-reveal-stagger]';

/** @param {Element} el */
function stagger(el) {
  if (!el.hasAttribute('data-reveal-stagger')) return;
  [...el.children].forEach((child, i) => {
    if (!(child instanceof HTMLElement)) return;
    if (!child.style.getPropertyValue('--i')) child.style.setProperty('--i', String(i));
  });
}

/** Replay the reveal (motion lab). @param {Element} el */
export function replay(el) {
  el.classList.remove('is-in');
  void (/** @type {HTMLElement} */ (el).offsetWidth);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
}

/** @param {{ reducedMotion: boolean }} ctx */
export function init(ctx) {
  const els = [...document.querySelectorAll(SELECTOR)];
  els.forEach(stagger);

  if (ctx.reducedMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  els.forEach((el) => io.observe(el));
}
