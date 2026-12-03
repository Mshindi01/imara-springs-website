// @ts-check
/**
 * A collection screen (schema kind "collection"): a list of items (one or more groups,
 * e.g. Announcements + Ministry updates), and an editor for one item at #edit=<group>:<key>.
 * Lists can be searched, filtered, reordered (buttons + drag) and added to; Remove sends
 * an item to Recently removed. The item editor has a slim live sketch of where the item
 * shows on the website (sketches.js), e.g. the whole branch page for a location.
 */
import * as store from '../store.js';
import { h, icon, button, clear, enter, nextId } from '../dom.js';
import { renderFields, optionLabel, isPending, optionsFrom, slugify, tool } from '../form.js';
import { picture } from '../media.js';
import { withPreview } from '../preview.js';
import { ITEM_SKETCHES } from '../sketches.js';
import { sections as headSections } from './form-screen.js';

const known = (/** @type {any} */ v) => typeof v === 'string' ? v.trim() !== '' && !isPending(v) : v != null;

/** @param {import('../app.js').Page} page */
export function render(page) {
  const draw = () => {
    clear(page.root);
    page.ctx.validators.length = 0;
    const m = location.hash.match(/^#edit=(\d+):(.+)$/);
    // One Preview at a time: the item has its own while it is open
    const headPreview = /** @type {HTMLElement | null} */ (document.querySelector('[data-screen-preview]'));
    if (headPreview) headPreview.hidden = Boolean(m);
    if (m) {
      const g = Number(m[1]);
      const key = decodeURIComponent(m[2]);
      const group = page.screen.collection.groups[g];
      const list = group ? store.get(group.path) ?? [] : [];
      const index = list.findIndex((/** @type {any} */ it) => String(it[page.screen.collection.key]) === key);
      if (index >= 0) return editor(page, g, index);
    }
    listView(page);
  };
  window.addEventListener('hashchange', () => {
    draw();
    enter(page.root);
    /** @type {HTMLElement | null} */ (page.root.querySelector('h2'))?.focus();
  });
  draw();
}

/* ───────────── scoping by role ───────────── */

/** Which items this role may see (branch and ministry editors see their own). @param {any} item */
function inScope(item, /** @type {any} */ screen) {
  const u = store.user();
  if (!u || u.role === 'admin' || u.role === 'editor' || u.role === 'approver') return true;
  if (screen.id === 'locations') return u.role === 'branch' && item.slug === u.branch;
  if (u.role === 'branch' && 'branch' in item) return item.branch === u.branch || item.branch === 'all';
  if (u.role === 'ministry' && 'ministry' in item) return !item.ministry || item.ministry === u.ministry;
  return true;
}

/* ───────────── the list ───────────── */

/** @param {any} item @param {string} key @param {any} col */
function metaText(item, key, col) {
  const v = store.get(key, item);
  if (typeof v === 'boolean') return key === 'approved' ? (v ? 'Approved' : 'Not approved yet') : v ? key : '';
  if (!known(v)) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(String(v))) {
    const d = new Date(v);
    return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric', ...(String(v).length > 10 ? { hour: '2-digit', minute: '2-digit' } : {}) });
  }
  const field = col.sections.flatMap((/** @type {any} */ s) => s.fields).find((/** @type {any} */ f) => f.key === key);
  return field && (field.options || field.optionsFrom) ? String(optionLabel(field, v)) : String(v);
}

/** @param {any} item */
function badges(item) {
  return [
    item.approved === false ? h('span', { class: 's-badge s-badge--warn', text: 'Not approved' }) : null,
    item.featured ? h('span', { class: 's-badge s-badge--ok', text: 'Featured' }) : null,
    item.sample ? h('span', { class: 's-badge', text: 'Example' }) : null,
    item.publishAt && Date.parse(item.publishAt) > Date.now() ? h('span', { class: 's-badge', text: 'Scheduled' }) : null,
    Object.values(item).some((v) => isPending(v)) ? h('span', { class: 's-badge s-badge--warn', text: 'Still to confirm' }) : null,
  ];
}

/** @param {import('../app.js').Page} page */
function listView(page) {
  const col = page.screen.collection;
  const searchId = nextId('q');
  const state = { q: '', filters: /** @type {Record<string, string>} */ ({}) };
  const lists = h('div', { class: 's-groups' });
  const u = store.user();
  const canAdd = !col.fixed;

  const drawLists = () => {
    clear(lists);
    col.groups.forEach((/** @type {any} */ group, /** @type {number} */ g) => {
      const arr = store.get(group.path) ?? [];
      const order = arr.map((/** @type {any} */ it, /** @type {number} */ i) => ({ it, i }));
      if (col.sort) order.sort((/** @type {any} */ a, /** @type {any} */ b) => String(a.it[col.sort] ?? '').localeCompare(String(b.it[col.sort] ?? '')));
      const shown = order.filter(({ it }) => {
        if (!inScope(it, page.screen)) return false;
        if (state.q && !JSON.stringify(it).toLowerCase().includes(state.q.toLowerCase())) return false;
        return Object.entries(state.filters).every(([k, v]) => !v || it[k] === v);
      });
      const sortable = col.sortable && !state.q && !Object.values(state.filters).some(Boolean);
      const ul = h('ul', { class: 's-cards', role: 'list' });
      shown.forEach(({ it, i }, n) => {
        const key = it[col.key];
        const mediaValue = it.media ?? it.image ?? it.photo ?? (it.youtube?.latest?.[0]?.id ? null : null);
        const li = h(
          'li',
          { class: 's-cardrow', draggable: sortable ? 'true' : null },
          sortable ? h('span', { class: 's-list__grip', 'aria-hidden': 'true' }, icon('grip-vertical')) : null,
          'media' in it || 'image' in it || 'photo' in it ? picture(mediaValue) : null,
          h(
            'div',
            { class: 's-cardrow__body' },
            h('a', { class: 's-cardrow__title', href: `#edit=${g}:${encodeURIComponent(key)}` }, known(it[col.title]) ? it[col.title] : '(No title yet)'),
            h('p', { class: 's-cardrow__meta', text: col.meta.map((/** @type {string} */ k) => metaText(it, k, col)).filter(Boolean).join(' · ') }),
            h('div', { class: 's-cardrow__badges' }, badges(it))
          ),
          sortable
            ? h(
                'span',
                { class: 's-list__tools' },
                tool('Up', 'arrow-up', `Move ${it[col.title] ?? ''} up`, () => move(group.path, i, shown[n - 1].i, `[aria-label^="Move ${CSS.escape(it[col.title] ?? '')} up"]`), { disabled: n === 0 }),
                tool('Down', 'arrow-down', `Move ${it[col.title] ?? ''} down`, () => move(group.path, i, shown[n + 1].i, `[aria-label^="Move ${CSS.escape(it[col.title] ?? '')} down"]`), { disabled: n === shown.length - 1 })
              )
            : null,
          h('a', { class: 's-btn s-btn--outline s-btn--small', href: `#edit=${g}:${encodeURIComponent(key)}` }, icon('pencil'), h('span', {}, 'Edit', h('span', { class: 'sr-only', text: ` ${it[col.title] ?? ''}` })))
        );
        if (sortable) {
          li.addEventListener('dragstart', (/** @type {DragEvent} */ e) => e.dataTransfer?.setData('text/plain', `${g}:${i}`));
          li.addEventListener('dragover', (/** @type {DragEvent} */ e) => (e.preventDefault(), li.classList.add('is-over')));
          li.addEventListener('dragleave', () => li.classList.remove('is-over'));
          li.addEventListener('drop', (/** @type {DragEvent} */ e) => {
            e.preventDefault();
            const [fg, fi] = (e.dataTransfer?.getData('text/plain') ?? '').split(':').map(Number);
            if (fg === g && fi !== i) move(group.path, fi, i);
          });
        }
        ul.append(li);
      });
      lists.append(
        h(
          'section',
          { class: 's-card' },
          h(
            'div',
            { class: 's-card__headrow' },
            h('h2', { class: 's-h2', tabindex: '-1', text: `${group.label} (${shown.length})` }),
            canAdd && group.add ? button(group.add, { variant: 'primary', small: true, iconName: 'plus', on: () => addItem(page, g) }) : null
          ),
          sortable && arr.length > 1 ? h('p', { class: 's-card__intro', text: 'Drag to change the order, or use the arrows.' }) : null,
          shown.length ? ul : h('p', { class: 's-list__empty', text: state.q ? 'Nothing matches your search.' : 'Nothing here yet.' })
        )
      );
    });
  };

  /** @param {string} path @param {number} from @param {number} to @param {string} [focusSel] */
  const move = (path, from, to, focusSel) => {
    const arr = store.get(path);
    const [it] = arr.splice(from, 1);
    arr.splice(to, 0, it);
    store.touch();
    drawLists();
    page.ctx.announce(`Moved to position ${to + 1} of ${arr.length}.`);
    if (focusSel) /** @type {HTMLElement | null} */ (lists.querySelector(focusSel))?.focus();
  };

  const toolbar = h(
    'div',
    { class: 's-toolbar' },
    col.search
      ? h('div', { class: 's-search' }, h('label', { for: searchId, class: 'sr-only', text: 'Search' }), icon('search'), h('input', { id: searchId, class: 's-input', type: 'search', placeholder: 'Search', on: { input: (/** @type {Event} */ e) => ((state.q = /** @type {HTMLInputElement} */ (e.target).value), drawLists()) } }))
      : null,
    (col.filters ?? []).map((/** @type {any} */ f) => {
      if (f.key === 'branch' && u?.role === 'branch') return null;
      const id = nextId('flt');
      const sel = h('select', { id, class: 's-input s-input--short', on: { change: (/** @type {Event} */ e) => ((state.filters[f.key] = /** @type {HTMLSelectElement} */ (e.target).value), drawLists()) } }, h('option', { value: '', text: 'All' }), optionsFrom(f.optionsFrom).map((o) => h('option', { value: o.value, text: o.label })));
      return h('div', { class: 's-filter' }, h('label', { for: id, text: f.label }), sel);
    }),
    (col.tools ?? []).includes('import')
      ? button('Import from Excel or CSV', {
          iconName: 'table',
          on: async () => {
            const { openImporter } = await import('../importer.js');
            openImporter(page, col.groups[0], drawLists);
          },
        })
      : null
  );

  if (page.screen.sections?.length) page.root.append(headSections(page, page.screen.sections));
  page.root.append(toolbar, lists);
  drawLists();
}

/** @param {import('../app.js').Page} page @param {number} g */
function addItem(page, g) {
  const col = page.screen.collection;
  const group = col.groups[g];
  const arr = store.get(group.path) ?? [];
  const item = structuredClone(group.template ?? {});
  const u = store.user();
  if (u?.role === 'branch' && 'branch' in item) item.branch = u.branch;
  if (u?.role === 'ministry' && 'ministry' in item) item.ministry = u.ministry;
  item[col.key] = `new-${Math.random().toString(36).slice(2, 7)}`;
  if (group.path === 'posts.posts') item.slug = '';
  arr.push(item);
  store.touch();
  location.hash = `#edit=${g}:${encodeURIComponent(item[col.key] || '')}`;
  page.ctx.announce('Added. Fill it in, then Save draft.');
}

/* ───────────── one item ───────────── */

/** @param {import('../app.js').Page} page @param {number} g @param {number} index */
function editor(page, g, index) {
  const col = page.screen.collection;
  const group = col.groups[g];
  const arr = store.get(group.path);
  const item = arr[index];
  const path = `${group.path}.${index}`;
  const ctx = { ...page.ctx, path, group: group.path };
  const title = h('h2', { class: 's-h2', tabindex: '-1', text: known(item[col.title]) ? item[col.title] : 'New item' });

  const previewTo = (() => {
    const p = group.preview ?? page.screen.preview;
    if (!p) return undefined;
    const key = group.path === 'posts.posts' || group.path === 'stories.stories' ? item.slug : item[col.key];
    return p.replace('{key}', key);
  })();

  const remove = col.fixed
    ? null
    : button('Remove', {
        variant: 'danger',
        iconName: 'trash-2',
        on: () => {
          const [it] = arr.splice(index, 1);
          store.trash({ path: group.path, index, item: it, label: it[col.title] || 'Untitled', screen: page.screen.id });
          page.ctx.announce('Removed. Save draft to keep this change; you can put it back from Recently removed.');
          location.hash = '';
        },
      });

  const form = h(
    'div',
    { class: 's-editor__form' },
    col.sections
      .filter((/** @type {any} */ s) => !s.only || s.only === group.path)
      .map((/** @type {any} */ s) => h('section', { class: 's-card' }, h('h3', { class: 's-h3', text: s.title }), s.intro ? h('p', { class: 's-card__intro', text: s.intro }) : null, renderFields(s.fields, item, ctx)))
  );
  form.addEventListener('input', () => (title.textContent = known(item[col.title]) ? item[col.title] : 'New item'));
  form.addEventListener('change', () => {
    // Keep the address (#edit=…) in step when the key itself changes (slugs)
    const k = item[col.key];
    const want = `#edit=${g}:${encodeURIComponent(k)}`;
    if (k && location.hash !== want) history.replaceState(null, '', want);
    // New items get an id from their title once it has one
    if (String(item[col.key]).startsWith('new-') && col.key !== 'slug' && known(item[col.title])) {
      item[col.key] = `${slugify(item[col.title]).slice(0, 40)}-${Math.random().toString(36).slice(2, 5)}`;
      history.replaceState(null, '', `#edit=${g}:${encodeURIComponent(item[col.key])}`);
    }
  });

  page.root.append(
    h(
      'div',
      { class: 's-editor__head' },
      h('a', { class: 's-back', href: '#' }, icon('chevron-left'), `All ${page.screen.title.toLowerCase()}`),
      title,
      h('div', { class: 's-row' }, previewTo ? button('Preview', { iconName: 'eye', small: true, on: () => page.preview(path, previewTo) }) : null, remove)
    ),
    ITEM_SKETCHES[page.screen.id]
      ? withPreview(form, { title: 'Where this shows on the website', draw: () => ITEM_SKETCHES[page.screen.id](item, group.path) })
      : h('div', { class: 's-editor' }, form)
  );
  title.focus();
}
