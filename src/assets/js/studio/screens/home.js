// @ts-check
/**
 * The Home screen: on the left, a slim live sketch of the home page (home-preview.js) that
 * shows which section you're editing and glows on the part you're typing into. On the
 * right, the sections in order: each says what it is, has a Show switch, Up / Down
 * (or drag), and the words, photos and buttons it has. Each section saves on its own;
 * moving a section saves the new order straight away.
 */
import * as store from '../store.js';
import { h, icon, clear } from '../dom.js';
import { renderFields, tool } from '../form.js';
import { HOME_FIELDS, HOME_SECTION_NAMES, HOME_SECTION_HELP } from '../schema.js';
import { miniPage } from '../home-preview.js';
import { savable, wholeUnit } from '../units.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const sections = store.get('home.sections') ?? [];
  const ul = h('ol', { class: 's-list s-list--home', role: 'list' });
  /** @type {Set<string>} */
  const open = new Set();
  /** @type {number | null} */
  let dragFrom = null;
  /** @type {string | null} the section being edited (the last one opened or focused) */
  let active = null;
  /** @type {string | null} the field being typed into */
  let focus = null;

  /* ───── the preview ───── */
  const host = h('div', { class: 's-preview__host' });
  const hint = h('p', { class: 's-preview__hint' });
  let queued = false;
  const drawPreview = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      clear(host).append(miniPage({ active, focus, onPick: pick }));
      const name = active ? HOME_SECTION_NAMES[active] ?? active : '';
      hint.textContent = active ? `You’re changing: ${name}` : 'Open a section on the right, or click one here.';
      /** @type {HTMLElement | null} */ (host.querySelector('.mp__sec.is-active'))?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  };
  /** Clicking a section in the sketch opens it in the list. @param {string} id */
  const pick = (id) => {
    const li = ul.querySelector(`[data-sec="${CSS.escape(id)}"]`);
    const details = /** @type {HTMLDetailsElement | null} */ (li?.querySelector('details'));
    if (!details) return;
    details.open = true;
    active = id;
    drawPreview();
    li?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    /** @type {HTMLElement | null} */ (details.querySelector('summary'))?.focus({ preventScroll: true });
  };

  /** @param {number} from @param {number} to @param {string} sel */
  const move = (from, to, sel) => {
    if (to < 0 || to >= sections.length) return;
    const [s] = sections.splice(from, 1);
    sections.splice(to, 0, s);
    const order = sections.map((/** @type {any} */ x) => x.id);
    store.commit(`Moved “${HOME_SECTION_NAMES[s.id] ?? s.id}”`, page.screen.id, (next) => {
      const list = store.get('home.sections', next) ?? [];
      list.sort((/** @type {any} */ a, /** @type {any} */ b) => order.indexOf(a.id) - order.indexOf(b.id));
    }, 'moved');
    draw();
    page.ctx.announce(`${HOME_SECTION_NAMES[s.id] ?? s.id} is now number ${to + 1} of ${sections.length}, and saved.`, 'ok');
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
        drawPreview();
      });
      const details = h(
        'details',
        { class: 's-list__details', open: open.has(s.id) || null },
        h(
          'summary',
          { class: 's-list__summary' },
          h('span', { class: 's-list__grip', 'aria-hidden': 'true', draggable: 'true' }, icon('grip-vertical')),
          h('span', { class: 's-list__num', text: String(i + 1) }),
          h('span', { class: 's-list__name' }, h('span', { class: 's-list__title', text: name }), h('span', { class: 's-list__sub', text: HOME_SECTION_HELP[s.id] ?? '' })),
          state,
          h(
            'span',
            { class: 's-list__tools' },
            tool('Up', 'arrow-up', `Move ${name} up`, () => move(i, i - 1, '[data-up]'), { disabled: i === 0, data: { up: '' } }),
            tool('Down', 'arrow-down', `Move ${name} down`, () => move(i, i + 1, '[data-down]'), { disabled: i === sections.length - 1, data: { down: '' } })
          )
        ),
        h(
          'div',
          { class: 's-home-sec' },
          h('label', { class: 's-switch-row' }, show, h('span', { class: 's-switch-row__text', text: `Show “${name}” on the home page` })),
          fields.length
            ? renderFields(fields, s, { ...page.ctx, path: `home.sections.${i}` })
            : h('p', { class: 's-field__help', text: 'This section fills itself from other screens (e.g. Locations, Stories). Here you can only show, hide or move it.' })
        )
      );
      details.addEventListener('toggle', () => {
        if (details.open) {
          open.add(s.id);
          active = s.id;
        } else {
          open.delete(s.id);
          if (active === s.id) active = [...open].at(-1) ?? null;
        }
        focus = null;
        drawPreview();
      });
      // focusing or typing in a field: that section is active, and its part glows
      details.addEventListener('focusin', (e) => {
        active = s.id;
        let key = null;
        let el = /** @type {HTMLElement | null} */ (e.target);
        while (el && el !== details) {
          if (el.dataset?.key) key = el.dataset.key; // the outermost field of this section wins
          el = el.parentElement;
        }
        focus = key;
        drawPreview();
      });
      details.addEventListener('input', drawPreview);
      const li = h('li', { class: 's-list__item', 'data-sec': s.id }, details);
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
      const savedSec = (/** @type {Record<string, any>} */ root) => (store.get('home.sections', root) ?? []).find((/** @type {any} */ x) => x.id === s.id);
      savable(
        page,
        li,
        wholeUnit(name, () => s, savedSec, (next) => {
          const list = store.get('home.sections', next) ?? [];
          const at = list.findIndex((/** @type {any} */ x) => x.id === s.id);
          if (at >= 0) list[at] = JSON.parse(JSON.stringify(s));
        })
      );
    });
    drawPreview();
  };
  draw();
  store.onChange(drawPreview);

  page.root.append(
    h(
      'div',
      { class: 's-split' },
      h('aside', { class: 's-preview', 'aria-label': 'Where this is on the home page' }, h('p', { class: 's-preview__title' }, icon('eye'), 'Where this is on the page'), hint, host),
      h(
        'section',
        { class: 's-card' },
        h('h2', { class: 's-h2', 'data-context-skip': '', text: 'Sections, top to bottom' }),
        h('p', { class: 's-card__intro', text: 'Open a section to edit it. The sketch on the left shows where it sits on the home page, and lights up the part you’re typing into. Use Up and Down (or drag) to change the order.' }),
        ul
      )
    )
  );
}
