// @ts-check
/**
 * drift.js: decorative circles at the page edges drift very slowly (a 20–30s loop)
 * and shift a little with scroll (parallax, never more than 20px).
 *
 * Markup: <div data-drift="0.06"> (the value is the parallax factor; negative = the
 * other way). One requestAnimationFrame loop for all of them, running only while at
 * least one is on screen and the tab is visible. No layout reads per frame: positions
 * are measured on load and resize. Reduced motion: they stay still.
 */

const MAX_PARALLAX = 20; // px
const DRIFT = 10; // px, the slow wander

/** @param {{ reducedMotion: boolean, onReducedMotionChange: (cb: (r: boolean) => void) => void }} ctx */
export function init(ctx) {
  const els = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('[data-drift]')]);
  if (!els.length || !('IntersectionObserver' in window)) return;

  const items = els.map((el, i) => ({ el, depth: Number(el.dataset.drift) || 0, phase: i * 2.1, centre: 0, on: false }));
  let reduced = ctx.reducedMotion;
  let raf = 0;
  let vh = window.innerHeight;

  const measure = () => {
    vh = window.innerHeight;
    for (const it of items) {
      const prev = it.el.style.transform;
      it.el.style.transform = '';
      const r = it.el.getBoundingClientRect();
      it.centre = r.top + window.scrollY + r.height / 2;
      it.el.style.transform = prev;
    }
  };

  /** @param {number} t */
  const frame = (t) => {
    raf = 0;
    const view = window.scrollY + vh / 2;
    for (const it of items) {
      if (!it.on) continue;
      const p = Math.max(-MAX_PARALLAX, Math.min(MAX_PARALLAX, (view - it.centre) * it.depth));
      const dx = Math.sin(t / 26000 * Math.PI * 2 + it.phase) * DRIFT;
      const dy = Math.cos(t / 21000 * Math.PI * 2 + it.phase) * DRIFT * 0.7;
      it.el.style.transform = `translate3d(${dx.toFixed(2)}px, ${(dy + p).toFixed(2)}px, 0)`;
    }
    schedule();
  };

  const schedule = () => {
    if (!raf && !reduced && items.some((it) => it.on)) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const it = items.find((x) => x.el === e.target);
      if (it) it.on = e.isIntersecting;
    }
    schedule();
  });
  items.forEach((it) => io.observe(it.el));

  measure();
  window.addEventListener('load', measure, { once: true }); // fonts and images settle the layout
  let timer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = window.setTimeout(measure, 200);
  });

  ctx.onReducedMotionChange((r) => {
    reduced = r;
    if (r) {
      cancelAnimationFrame(raf);
      raf = 0;
      items.forEach((it) => (it.el.style.transform = ''));
    } else schedule();
  });
}
