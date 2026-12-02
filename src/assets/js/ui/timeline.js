// @ts-check
/**
 * timeline.js: the history "Y" timeline (partials/history-timeline.mjs).
 *
 *  - Each event's distance from the middle of the view (in columns) is written to --d
 *    on every scroll frame; CSS turns it into fade + greyscale, so the event in the
 *    middle is crisp and older/newer ones are faint.
 *  - It opens on the MOST RECENT event (older ones sit faint to the left).
 *  - Tapping a faint event brings it to the middle (captured before its button, so its
 *    story doesn't open yet); tapping the middle one opens its story (dialog module).
 *  - ← → keys on the timeline, the arrow buttons and swipe/scroll all move along.
 *  - Reduced motion: jumps instead of smooth scrolls.
 */
import { prefersReduced } from '../motion/tokens.js';

/** @param {HTMLElement} root */
function setup(root) {
  const scroller = /** @type {HTMLElement} */ (root.querySelector('.tl__scroller'));
  const events = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('[data-tl-event]')]);
  const nav = /** @type {HTMLElement | null} */ (root.querySelector('[data-tl-nav]'));
  const count = /** @type {HTMLElement | null} */ (root.querySelector('[data-tl-count]'));
  if (!scroller || !events.length) return;
  root.classList.add('is-enhanced');
  if (nav) nav.hidden = false;

  const behavior = () => (prefersReduced() ? 'auto' : 'smooth');
  const centreOf = (/** @type {HTMLElement} */ el) => {
    const r = el.getBoundingClientRect();
    return r.left + r.width / 2;
  };
  const middle = () => {
    const r = scroller.getBoundingClientRect();
    return r.left + r.width / 2;
  };
  const colWidth = () => events[0].getBoundingClientRect().width || 230;

  const nearest = () => {
    const mid = middle();
    let best = 0;
    let bestD = Infinity;
    events.forEach((e, i) => {
      const d = Math.abs(centreOf(e) - mid);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  };

  const paint = () => {
    const mid = middle();
    const w = colWidth();
    events.forEach((e) => {
      const d = Math.abs(centreOf(e) - mid) / w;
      e.style.setProperty('--d', d.toFixed(3));
      e.classList.toggle('is-centre', d < 0.5);
    });
    if (count) count.textContent = `${nearest() + 1} / ${events.length}`;
  };

  let frame = 0;
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  };

  /** @param {number} i @param {ScrollBehavior} [how] */
  const centre = (i, how = behavior()) => {
    const e = events[Math.max(0, Math.min(events.length - 1, i))];
    scroller.scrollTo({ left: scroller.scrollLeft + (centreOf(e) - middle()), behavior: how });
  };

  scroller.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // A tap on a faint event centres it first; the middle one opens its story.
  scroller.addEventListener(
    'click',
    (ev) => {
      const e = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (ev.target).closest('[data-tl-event]'));
      if (!e || e.classList.contains('is-centre')) return;
      ev.preventDefault();
      ev.stopPropagation();
      centre(events.indexOf(e));
    },
    true
  );
  scroller.addEventListener('keydown', (ev) => {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    centre(nearest() + (ev.key === 'ArrowRight' ? 1 : -1));
  });
  root.querySelectorAll('[data-tl-step]').forEach((b) =>
    b.addEventListener('click', () => centre(nearest() + Number(/** @type {HTMLElement} */ (b).dataset.tlStep)))
  );

  // Open on the most recent event (the tab may be hidden at first: retry when shown).
  // Layout can still shift a moment later (fonts, padding), so centre again once it
  // settles, unless the visitor has already moved along.
  let touched = false;
  scroller.addEventListener('pointerdown', () => (touched = true), { once: true });
  scroller.addEventListener('keydown', () => (touched = true), { once: true });
  root.querySelectorAll('[data-tl-step]').forEach((b) => b.addEventListener('click', () => (touched = true)));
  const settle = () => {
    if (touched || !scroller.clientWidth) return;
    centre(events.length - 1, 'auto');
    paint();
  };
  const start = () => {
    if (!scroller.clientWidth) return false;
    centre(events.length - 1, 'auto');
    paint();
    setTimeout(settle, 200);
    window.addEventListener('load', settle, { once: true });
    return true;
  };
  if (!start()) {
    const ro = new ResizeObserver(() => {
      if (start()) ro.disconnect();
    });
    ro.observe(scroller);
  }
}

export function init() {
  document.querySelectorAll('[data-timeline]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
