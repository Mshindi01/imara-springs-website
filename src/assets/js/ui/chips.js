// @ts-check
/**
 * chips.js: single-choice filter chips (aria-pressed). Shows the [data-filter-item]
 * elements inside data-target whose data-<key> matches the pressed chip's value
 * ("all" on either side always matches). Without JS the chips stay hidden and
 * every item shows.
 */

/** @param {HTMLElement} group */
function setup(group) {
  const key = group.dataset.key ?? '';
  const target = document.querySelector(group.dataset.target ?? '');
  const buttons = /** @type {HTMLButtonElement[]} */ ([...group.querySelectorAll('button[data-value]')]);
  if (!target || !buttons.length) return;
  group.hidden = false;
  const items = /** @type {HTMLElement[]} */ ([...target.querySelectorAll('[data-filter-item]')]);

  const apply = (/** @type {string} */ value, animate = true) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
    for (const item of items) {
      const v = item.dataset[key] ?? 'all';
      const show = value === 'all' || v === 'all' || v.split(' ').includes(value);
      const wasOut = item.hidden;
      item.hidden = !show; // [hidden] is enforced in the reset layer, whatever the item's display
      item.classList.toggle('is-filtered-in', show && wasOut && animate);
    }
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.value ?? 'all')));
  const pressed = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') ?? buttons[0];
  apply(pressed.dataset.value ?? 'all', false);
}

export function init() {
  document.querySelectorAll('[data-chips]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
