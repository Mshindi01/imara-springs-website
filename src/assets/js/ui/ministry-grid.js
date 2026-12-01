// @ts-check
/**
 * ministry-grid.js: the expanding ministry gallery (partials/ministry-grid.mjs).
 *
 * Tapping a card opens ONE shared, screen-wide blue panel inserted right after the last
 * card of that card's row (so the rows below move down to make room). The card's own
 * details are moved into the panel (not copied: ids stay unique) and moved back when it
 * closes. A small notch points up at the open card. The same card, the ×, or Esc closes
 * it; another card moves it. Opening eases height + opacity (reduced motion: instant).
 * The location chips close it before they filter; a resize re-places it.
 */
import { ease, prefersReduced } from '../motion/tokens.js';

/** @param {HTMLElement} grid */
function setup(grid) {
  const items = /** @type {HTMLElement[]} */ ([...grid.querySelectorAll(':scope > .min-grid__item')]);
  if (!items.length) return;
  grid.classList.add('is-enhanced');

  const panel = document.createElement('li');
  panel.className = 'min-panel';
  panel.id = `${grid.id || 'min-grid'}-panel`;
  panel.hidden = true;
  panel.setAttribute('role', 'region');
  panel.innerHTML = '<div class="min-panel__inner"><button type="button" class="min-panel__close"><span class="sr-only">Close</span></button><div class="min-panel__slot"></div></div>';
  const close = /** @type {HTMLButtonElement} */ (panel.querySelector('.min-panel__close'));
  close.insertAdjacentHTML('afterbegin', '<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
  const slot = /** @type {HTMLElement} */ (panel.querySelector('.min-panel__slot'));

  /** @type {HTMLElement | null} */
  let openItem = null;

  for (const item of items) {
    const button = /** @type {HTMLButtonElement} */ (item.querySelector('[data-min-open]'));
    button.disabled = false;
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => (openItem === item ? shut() : open(item)));
  }

  /** Insert the panel after the last visible card that shares this card's row. @param {HTMLElement} item */
  const place = (item) => {
    const visible = items.filter((i) => !i.hidden);
    const top = item.offsetTop;
    let last = item;
    for (const i of visible) if (Math.abs(i.offsetTop - top) < 4 && visible.indexOf(i) > visible.indexOf(last)) last = i;
    last.after(panel);
    // the notch points at the middle of the open card
    const gridBox = grid.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    panel.style.setProperty('--notch-x', `${box.left - gridBox.left + box.width / 2}px`);
  };

  /** @param {HTMLElement} item */
  const open = (item) => {
    const switching = Boolean(openItem);
    if (openItem) restore(openItem);
    openItem = item;
    const info = /** @type {HTMLElement} */ (item.querySelector('[data-min-info]'));
    slot.append(info);
    panel.setAttribute('aria-label', item.querySelector('.min-card__title')?.textContent ?? 'Ministry');
    items.forEach((i) => {
      const b = /** @type {HTMLElement} */ (i.querySelector('[data-min-open]'));
      b.setAttribute('aria-expanded', String(i === item));
      i.classList.toggle('is-open', i === item);
    });
    panel.hidden = false;
    place(item);
    if (!prefersReduced()) {
      const h = panel.scrollHeight;
      panel.animate(
        switching
          ? [{ opacity: 0.4 }, { opacity: 1 }]
          : [{ height: '0px', opacity: 0, marginBlock: '0px' }, { height: `${h}px`, opacity: 1 }],
        { duration: switching ? 300 : 500, easing: ease('out') }
      );
    }
    // keep the open card and its panel in view
    requestAnimationFrame(() => panel.scrollIntoView({ block: 'nearest', behavior: prefersReduced() ? 'auto' : 'smooth' }));
  };

  /** Put a card's details back under the card. @param {HTMLElement} item */
  const restore = (item) => {
    const info = slot.querySelector('[data-min-info]');
    if (info) item.append(info);
    item.classList.remove('is-open');
    item.querySelector('[data-min-open]')?.setAttribute('aria-expanded', 'false');
  };

  const shut = () => {
    if (!openItem) return;
    const item = openItem;
    openItem = null;
    const finish = () => {
      if (openItem) return; // reopened meanwhile
      restore(item);
      panel.hidden = true;
    };
    if (prefersReduced()) return finish(), /** @type {HTMLElement} */ (item.querySelector('[data-min-open]')).focus();
    panel
      .animate([{ height: `${panel.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0, marginBlock: '0px' }], { duration: 350, easing: ease('out') })
      .finished.then(finish, finish);
    /** @type {HTMLElement} */ (item.querySelector('[data-min-open]')).focus();
  };

  close.addEventListener('click', shut);
  panel.addEventListener('keydown', (e) => e.key === 'Escape' && shut());
  window.addEventListener('resize', () => openItem && place(openItem), { passive: true });
  // The location chips: close first, then they filter.
  const chipsTarget = grid.closest('[id]');
  document.querySelectorAll('[data-chips]').forEach((group) => {
    const target = /** @type {HTMLElement} */ (group).dataset.target ?? '';
    if (chipsTarget && target === `#${chipsTarget.id}`) group.addEventListener('click', () => openItem && shut(), true);
  });
}

export function init() {
  document.querySelectorAll('[data-min-grid]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
