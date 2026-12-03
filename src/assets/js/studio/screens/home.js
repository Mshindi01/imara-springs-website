// @ts-check
/**
 * The Home screen: the sections in order, each with a Show switch, Move up / Move down
 * (or drag), and the words, photos and buttons that section has.
 */
import * as store from '../store.js';
import { h, icon, clear } from '../dom.js';
import { renderFields } from '../form.js';
import { HOME_FIELDS, HOME_SECTION_NAMES } from '../schema.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const sections = store.get('home.sections') ?? [];
  const ul = h('ol', { class: 's-list s-list--home', role: 'list' });
  /** @type {Set<string>} */
  const open = new Set();
  /** @type {number | null} */
  let dragFrom = null;

  /** @param {number} from @param {number} to @param {string} sel */
  const move = (from, to, sel) => {
    if (to < 0 || to >= sections.length) return;
    const [s] = sections.splice(from, 1);
    sections.splice(to, 0, s);
    store.touch();
    draw();
    page.ctx.announce(`${HOME_SECTION_NAMES[s.id] ?? s.id} is now number ${to + 1} of ${sections.length}.`);
    /** @type {HTMLElement | null} */ (ul.children[to]?.querySelector(sel))?.focus();
  };

  const draw = () => {
    clear(ul);
    page.ctx.validators.length = 0;
    sections.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
      const name = HOME_SECTION_NAMES[s.id] ?? s.id;
      const fields = Object.keys(s).filter((k) => HOME_FIELDS[k]).map((k) => HOME_FIELDS[k]);
      const show = h('input', { type: 'checkbox', role: 'switch', class: 's-switch', checked: s.visible !== false, 'aria-label': `Show ${name}` });
      const state = h('span', { class: ['s-badge', s.visible === false ? '' : 's-badge--ok'], text: s.visible === false ? 'Hidden' : 'Showing' });
      show.addEventListener('change', () => {
        s.visible = show.checked;
        state.textContent = show.checked ? 'Showing' : 'Hidden';
        state.className = `s-badge${show.checked ? ' s-badge--ok' : ''}`;
        store.touch();
      });
      const details = h(
        'details',
        { class: 's-list__details', open: open.has(s.id) || null },
        h(
          'summary',
          { class: 's-list__summary' },
          h('span', { class: 's-list__grip', 'aria-hidden': 'true', draggable: 'true' }, icon('grip-vertical')),
          h('span', { class: 's-list__num', text: String(i + 1) }),
          h('span', { class: 's-list__title', text: name }),
          state,
          h(
            'span',
            { class: 's-list__tools' },
            h('button', { type: 'button', class: 's-icon-btn', 'aria-label': `Move ${name} up`, disabled: i === 0, dataset: { up: '' }, on: { click: (/** @type {Event} */ e) => (e.preventDefault(), move(i, i - 1, '[data-up]')) } }, icon('arrow-up')),
            h('button', { type: 'button', class: 's-icon-btn', 'aria-label': `Move ${name} down`, disabled: i === sections.length - 1, dataset: { down: '' }, on: { click: (/** @type {Event} */ e) => (e.preventDefault(), move(i, i + 1, '[data-down]')) } }, icon('arrow-down'))
          )
        ),
        h('div', { class: 's-home-sec' }, h('label', { class: 's-switch-row' }, show, h('span', { class: 's-switch-row__text', text: 'Show this section on the home page' })), fields.length ? renderFields(fields, s, { ...page.ctx, path: `home.sections.${i}` }) : h('p', { class: 's-field__help', text: 'This section fills itself from other screens (e.g. Locations, Stories).' }))
      );
      details.addEventListener('toggle', () => (details.open ? open.add(s.id) : open.delete(s.id)));
      const li = h('li', { class: 's-list__item' }, details);
      li.addEventListener('dragstart', () => (dragFrom = i));
      li.addEventListener('dragover', (/** @type {DragEvent} */ e) => (e.preventDefault(), li.classList.add('is-over')));
      li.addEventListener('dragleave', () => li.classList.remove('is-over'));
      li.addEventListener('drop', (/** @type {DragEvent} */ e) => {
        e.preventDefault();
        li.classList.remove('is-over');
        if (dragFrom !== null && dragFrom !== i) move(dragFrom, i, 'summary');
        dragFrom = null;
      });
      ul.append(li);
    });
  };
  draw();
  page.root.append(
    h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: 'Sections, top to bottom' }), h('p', { class: 's-card__intro', text: 'Open a section to edit it. Drag, or use the arrows, to change the order. Sections marked "only when there are some" hide themselves when empty.' }), ul)
  );
}
