// @ts-check
/**
 * calendar-reel.js: the ministry calendar reel (partials/calendar-reel.mjs).
 *
 *  - Cards sit on a line (native scroll-snap). Each card's distance from the middle
 *    (in card widths) is written to --d on every scroll frame; CSS turns it into scale,
 *    fade and a little blur, so the middle card is crisp and the far ones are faint.
 *  - Tapping a faint card brings it to the middle (it doesn't open yet); tapping the
 *    middle card opens its modal. Prev / next buttons, ← → keys and swipe also work.
 *  - Month arrows step through the months that have events.
 *  - "View full calendar" moves the full list (on the page without JS) into a modal.
 *  - Reduced motion: no scaling or blur (CSS), and jumps instead of smooth scrolls.
 */
import { prefersReduced } from '../motion/tokens.js';

/** @param {HTMLElement} root */
function setup(root) {
  const panels = /** @type {HTMLElement[]} */ ([...root.querySelectorAll('.cal-reel__panel')]);
  const nav = /** @type {HTMLElement} */ (root.querySelector('[data-cal-nav]'));
  const count = /** @type {HTMLElement} */ (root.querySelector('[data-cal-count]'));
  const monthName = /** @type {HTMLElement} */ (root.querySelector('[data-cal-month-name]'));
  const monthNote = /** @type {HTMLElement} */ (root.querySelector('[data-cal-note]'));
  const monthBtns = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll('[data-cal-month]')]);
  const initialNote = monthNote.textContent ?? '';
  let index = Math.max(0, panels.findIndex((p) => !p.hidden));
  root.classList.add('is-enhanced');
  nav.hidden = false;

  const behavior = () => (prefersReduced() ? 'auto' : 'smooth');
  const track = () => /** @type {HTMLElement} */ (panels[index].querySelector('.cal-reel__track'));
  const items = () => /** @type {HTMLElement[]} */ ([...track().children]);

  /** Which card is nearest the middle. */
  const centred = () => {
    const t = track();
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    items().forEach((item, i) => {
      const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  /** Write each card's distance from the middle (in card widths) to --d. */
  const paint = () => {
    const t = track();
    const mid = t.scrollLeft + t.clientWidth / 2;
    const list = items();
    list.forEach((item) => {
      const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid) / (item.offsetWidth || 1);
      item.style.setProperty('--d', d.toFixed(3));
      item.classList.toggle('is-centre', d < 0.5);
    });
    count.textContent = `${centred() + 1} / ${list.length}`;
  };

  let frame = 0;
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  };

  /** @param {number} i @param {ScrollBehavior} [how] */
  const centre = (i, how = behavior()) => {
    const list = items();
    const item = list[Math.max(0, Math.min(list.length - 1, i))];
    if (!item) return;
    const t = track();
    t.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - t.clientWidth / 2, behavior: how });
  };

  const showMonth = (/** @type {number} */ next) => {
    if (next < 0 || next >= panels.length) return;
    panels[index].hidden = true;
    index = next;
    panels[index].hidden = false;
    monthName.textContent = panels[index].dataset.label ?? '';
    monthNote.textContent = index === 0 ? initialNote : 'Coming up in';
    monthBtns.forEach((b) => {
      b.hidden = false;
      b.disabled = index + Number(b.dataset.calMonth) < 0 || index + Number(b.dataset.calMonth) >= panels.length;
    });
    requestAnimationFrame(() => {
      centre(0, 'auto');
      paint();
    });
  };

  for (const panel of panels) {
    const t = /** @type {HTMLElement} */ (panel.querySelector('.cal-reel__track'));
    t.addEventListener('scroll', onScroll, { passive: true });
    // A tap on a faint card brings it to the middle first (captured before the card's
    // own button sees it, so its modal doesn't open yet); the middle card opens its modal.
    t.addEventListener(
      'click',
      (e) => {
        const item = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('.cal-reel__item'));
        if (!item || item.classList.contains('is-centre')) return;
        e.preventDefault();
        e.stopPropagation();
        centre(items().indexOf(item));
      },
      true
    );
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      centre(centred() + (e.key === 'ArrowRight' ? 1 : -1));
    });
  }
  root.querySelectorAll('[data-cal-step]').forEach((b) =>
    b.addEventListener('click', () => centre(centred() + Number(/** @type {HTMLElement} */ (b).dataset.calStep)))
  );
  monthBtns.forEach((b) => b.addEventListener('click', () => showMonth(index + Number(b.dataset.calMonth))));
  window.addEventListener('resize', onScroll, { passive: true });

  // Full calendar → a modal.
  const full = /** @type {HTMLElement | null} */ (root.querySelector('[data-cal-full]'));
  const dialog = /** @type {HTMLDialogElement | null} */ (root.querySelector('[data-cal-dialog]'));
  const slot = root.querySelector('[data-cal-full-slot]');
  const open = /** @type {HTMLButtonElement | null} */ (root.querySelector('[data-cal-full-open]'));
  if (full && dialog && slot && open && typeof dialog.showModal === 'function') {
    full.querySelector('.cal-full__title')?.classList.add('sr-only');
    slot.append(full);
    open.hidden = false;
    open.addEventListener('click', () => dialog.showModal());
    dialog.querySelectorAll('[data-dialog-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
    dialog.addEventListener('close', () => open.focus());
  }

  // Start on the first event of the month. Scroll-snap can settle on a neighbour once the
  // enhanced padding applies, so centre again when layout has settled (unless the visitor
  // has already moved the reel).
  let touched = false;
  panels.forEach((p) => p.querySelector('.cal-reel__track')?.addEventListener('pointerdown', () => (touched = true), { once: true }));
  root.querySelectorAll('[data-cal-step], [data-cal-month]').forEach((b) => b.addEventListener('click', () => (touched = true)));
  showMonth(index);
  const settle = () => {
    if (touched) return;
    centre(0, 'auto');
    paint();
  };
  setTimeout(settle, 150);
  window.addEventListener('load', settle, { once: true });
}

export function init() {
  document.querySelectorAll('[data-cal-reel]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
