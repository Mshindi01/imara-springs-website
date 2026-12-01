// @ts-check
/**
 * ministry-grid.js: the expanding ministry gallery (partials/ministry-grid.mjs).
 *
 * Tapping a card opens ONE shared blue panel BESIDE the card, in the same row: it takes
 * two columns to the right of the card, or to the left when the card ends its row (the
 * other cards flow around it: grid-auto-flow: dense). With one column (phones) it opens
 * underneath, full width. The card's own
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

  const clearPlacement = () => {
    items.forEach((i) => {
      i.style.gridColumn = '';
      i.style.gridRow = '';
    });
    panel.style.gridColumn = '';
    panel.style.gridRow = '';
    panel.removeAttribute('data-side');
  };

  /** Put the panel beside the card (same row), or under it on one-column layouts. @param {HTMLElement} item */
  const place = (item) => {
    clearPlacement();
    item.after(panel);
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    if (cols < 2) {
      panel.style.gridColumn = '1 / -1';
      panel.dataset.side = 'below';
      return;
    }
    const visible = items.filter((i) => !i.hidden);
    const index = visible.indexOf(item);
    const col = index % cols; // 0-based column where the card sits now
    const row = Math.floor(index / cols) + 1;
    const span = Math.min(2, cols - 1);
    const right = col + span < cols;
    const cardCol = right ? col + 1 : cols; // a card at the end of its row stays on the right
    const panelStart = right ? cardCol + 1 : cols - span;
    item.style.gridColumn = String(cardCol);
    item.style.gridRow = String(row);
    panel.style.gridColumn = `${panelStart} / span ${span}`;
    panel.style.gridRow = String(row);
    panel.dataset.side = right ? 'right' : 'left';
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
      const side = panel.dataset.side;
      const from = side === 'right' ? 'translateX(-24px)' : side === 'left' ? 'translateX(24px)' : 'translateY(-12px)';
      panel.animate([{ opacity: 0, transform: `${from} scale(.98)` }, { opacity: 1, transform: 'none' }], {
        duration: switching ? 320 : 480,
        easing: ease('out'),
      });
    }
    // keep the open card and its panel in view
    requestAnimationFrame(() => panel.scrollIntoView({ block: 'nearest', behavior: prefersReduced() ? 'auto' : 'smooth' }));
  };

  /** Put a card's details back under the card. @param {HTMLElement} item */
  const restore = (item) => {
    clearPlacement();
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
    panel.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.98)' }], { duration: 250, easing: ease('out') }).finished.then(finish, finish);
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
