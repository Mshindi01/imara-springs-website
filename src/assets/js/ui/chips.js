// @ts-check
/**
 * chips.js: single-choice chips (aria-pressed). Without JS the chips stay hidden
 * and every item shows.
 *  - data-mode="filter": shows the [data-filter-item] elements inside data-target
 *    whose data-<key> matches the pressed chip ("all" on either side matches).
 *  - data-mode="swap": one item at a time; the old and new items share one grid
 *    cell (target [data-stack] gets .is-stacked) and crossfade (--ease-in-out).
 */
import { ease, prefersReduced } from '../motion/tokens.js';

/** @param {HTMLElement} group */
function setup(group) {
  const key = group.dataset.key ?? '';
  const swap = group.dataset.mode === 'swap';
  const target = /** @type {HTMLElement | null} */ (document.querySelector(group.dataset.target ?? ''));
  const buttons = /** @type {HTMLButtonElement[]} */ ([...group.querySelectorAll('button[data-value]')]);
  if (!target || !buttons.length) return;
  group.hidden = false;
  if (swap) target.classList.add('is-stacked');
  const items = /** @type {HTMLElement[]} */ ([...target.querySelectorAll('[data-filter-item]')]);
  /** @type {HTMLElement | null} the item on show (swap mode) */
  let shown = null;
  const matches = (/** @type {HTMLElement} */ item, /** @type {string} */ value) => {
    const v = item.dataset[key] ?? 'all';
    return value === 'all' || v === 'all' || v.split(' ').includes(value);
  };

  const apply = (/** @type {string} */ value, animate = true) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));

    if (swap) {
      const next = items.find((i) => matches(i, value));
      if (!next || next === shown) return;
      const prev = shown;
      shown = next;
      items.forEach((i) => {
        if (i !== next && i !== prev) i.hidden = true;
      });
      next.hidden = false;
      if (!prev) return;
      if (!animate || prefersReduced()) {
        prev.hidden = true;
        return;
      }
      const easing = ease('in-out');
      [prev, next].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      next.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing });
      const out = prev.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing, fill: 'forwards' });
      out.finished
        .then(() => {
          if (shown !== prev) prev.hidden = true;
          out.cancel();
        })
        .catch(() => {});
      return;
    }

    for (const item of items) {
      const show = matches(item, value);
      const wasOut = item.hidden;
      item.hidden = !show; // [hidden] is enforced in the reset layer, whatever the item's display
      item.classList.toggle('is-filtered-in', show && wasOut && animate);
    }
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.value ?? 'all')));
  // data-initial: a value no chip has (e.g. "choose") shows a prompt until someone picks.
  const pressed = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') ?? buttons[0];
  apply(group.dataset.initial ?? pressed.dataset.value ?? 'all', false);
}

export function init() {
  document.querySelectorAll('[data-chips]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
