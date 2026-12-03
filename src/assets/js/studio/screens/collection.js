// @ts-check
/**
 * A collection screen (schema kind "collection"): a list of items (one or more groups,
 * e.g. Announcements + Ministry updates), and an editor for one item at #edit=<group>:<key>.
 * Lists can be searched, filtered, reordered (buttons + drag) and added to; Remove sends
 * an item to Recently removed. Some screens add a side panel (what's showing on a branch
 * page, the pillars circle, the history timeline, a ministry's updates).
 */
import * as store from '../store.js';
import { h, icon, button, clear, enter, nextId } from '../dom.js';
import { renderFields, optionLabel, isPending, optionsFrom, slugify } from '../form.js';
import { picture, youtubeId } from '../media.js';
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
                h('button', { type: 'button', class: 's-icon-btn', 'aria-label': `Move ${it[col.title] ?? ''} up`, disabled: n === 0, on: { click: () => move(group.path, i, shown[n - 1].i, `[aria-label^="Move ${CSS.escape(it[col.title] ?? '')} up"]`) } }, icon('arrow-up')),
                h('button', { type: 'button', class: 's-icon-btn', 'aria-label': `Move ${it[col.title] ?? ''} down`, disabled: n === shown.length - 1, on: { click: () => move(group.path, i, shown[n + 1].i, `[aria-label^="Move ${CSS.escape(it[col.title] ?? '')} down"]`) } }, icon('arrow-down'))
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
    h('div', { class: ['s-editor', col.aside && 's-editor--aside'] }, form, col.aside ? aside(col.aside, item, page) : null)
  );
  title.focus();
}

/* ───────────── side panels ───────────── */

/** @param {string} kind @param {any} item @param {import('../app.js').Page} page */
function aside(kind, item, page) {
  const panel = h('aside', { class: 's-aside', 'aria-label': 'Live summary' });
  const draw = () => {
    clear(panel);
    if (kind === 'branch-showing') panel.append(...branchShowing(item, page));
    if (kind === 'pillar-circle') panel.append(...pillarCircle(item));
    if (kind === 'timeline') panel.append(...timeline(item));
    if (kind === 'ministry-updates') panel.append(...ministryUpdates(item, page));
  };
  draw();
  store.onChange(() => requestAnimationFrame(draw));
  return panel;
}

/**
 * What the branch page shows right now. Mirrors branchHas() in src/templates/location.mjs:
 * a section appears only once it has content.
 * @param {any} b @param {import('../app.js').Page} page
 */
function branchShowing(b, page) {
  const d = store.data();
  const visible = (/** @type {any} */ p) => p.approved || p.sample;
  const leads = (d.people?.leadPastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.serves?.includes(b.slug));
  const execs = (d.people?.executivePastors ?? []).filter((/** @type {any} */ p) => visible(p) && p.branch === b.slug);
  const sermons = (b.youtube?.latest ?? []).filter((/** @type {any} */ v) => v?.id).length;
  const services = (b.services ?? []).filter((/** @type {any} */ s) => known(s.time)).length;
  const announcements = (d.announcements?.announcements ?? []).filter((/** @type {any} */ a) => a.branch === b.slug || a.branch === 'all').length;
  const ministries = (d.ministries?.ministries ?? []).filter((/** @type {any} */ m) => m.branch === b.slug || m.branch === 'all').length;
  const socials = (b.social ?? []).filter((/** @type {any} */ s) => known(s.url)).length;
  const rows = [
    ['Service times', services, services ? `showing ${services}` : 'hidden until you add a time'],
    ['Live player', youtubeId(b.live?.url) ? 1 : 0, youtubeId(b.live?.url) ? 'live now' : 'shows only while you’re live'],
    ['Find us (map)', [b.venue?.address, b.venue?.mapQuery, b.venue?.directionsUrl].some(known) ? 1 : 0, [b.venue?.address, b.venue?.mapQuery, b.venue?.directionsUrl].some(known) ? 'showing' : 'hidden until you add the address'],
    ['Your pastors', leads.length + execs.length + (b.teams ?? []).length, leads.length + execs.length + (b.teams ?? []).length ? `showing ${leads.length + execs.length} pastor(s), ${(b.teams ?? []).length} team(s)` : 'hidden until a pastor is approved or a team is added'],
    ['Sermons', sermons, sermons ? `showing ${sermons}` : 'hidden until you add a sermon'],
    ['Happening (announcements)', announcements, announcements ? `showing ${announcements}` : 'hidden until there is an announcement'],
    ['Ministries', ministries, ministries ? `showing ${ministries}` : 'hidden until a ministry meets here'],
    ['Give', b.give?.paybill || known(b.give?.writeup) ? 1 : 0, b.give?.paybill ? `paybill ${b.give.paybill}` : 'hidden until you add the paybill'],
    ['Follow us', socials, socials ? `showing ${socials}` : 'hidden until you add a real account'],
  ];
  void page;
  return [
    h('h2', { class: 's-h3', text: 'What’s showing on this page' }),
    h('p', { class: 's-field__help', text: 'Sections appear on their own once they have something in them.' }),
    h(
      'ul',
      { class: 's-showing', role: 'list' },
      rows.map(([label, n, text]) => h('li', { class: n ? 'is-on' : 'is-off' }, icon(n ? 'circle-check' : 'eye'), h('span', {}, h('strong', { text: label }), h('span', { text: String(text) }))))
    ),
  ];
}

/** The circle with the pillars in their current order. @param {any} current */
function pillarCircle(current) {
  const list = store.get('pillars.pillars') ?? [];
  const n = list.length;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 220 220');
  svg.setAttribute('class', 's-circle');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `The circle, in order: ${list.map((/** @type {any} */ p) => p.name).join(', ')}`);
  const ring = document.createElementNS(NS, 'circle');
  ring.setAttribute('cx', '110');
  ring.setAttribute('cy', '110');
  ring.setAttribute('r', '70');
  ring.setAttribute('class', 's-circle__ring');
  svg.append(ring);
  list.forEach((/** @type {any} */ p, /** @type {number} */ i) => {
    const t = (i * 2 * Math.PI) / n;
    const x = 110 + 70 * Math.sin(t);
    const y = 110 - 70 * Math.cos(t);
    const dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('cx', String(x));
    dot.setAttribute('cy', String(y));
    dot.setAttribute('r', p === current ? '9' : '6');
    dot.setAttribute('class', p === current ? 's-circle__dot is-current' : 's-circle__dot');
    const label = document.createElementNS(NS, 'text');
    label.setAttribute('x', String(110 + 96 * Math.sin(t)));
    label.setAttribute('y', String(114 - 92 * Math.cos(t)));
    label.setAttribute('text-anchor', Math.abs(Math.sin(t)) < 0.2 ? 'middle' : Math.sin(t) > 0 ? 'start' : 'end');
    label.setAttribute('class', p === current ? 's-circle__label is-current' : 's-circle__label');
    label.textContent = String(p.name ?? '').toUpperCase();
    svg.append(dot, label);
  });
  return [h('h2', { class: 's-h3', text: 'The circle' }), svg, h('p', { class: 's-field__help', text: 'Change the order on the list of pillars (Back to all).' })];
}

/** A mini "Y": the two churches, then one. @param {any} current */
function timeline(current) {
  const ms = store.get('about.history.milestones') ?? [];
  const lanes = /** @type {Record<string, any[]>} */ ({ lifespring: [], imara: [], merged: [] });
  ms.forEach((/** @type {any} */ m) => (lanes[m.lineage] ?? lanes.merged).push(m));
  const names = store.get('about.history.lineages') ?? {};
  const lane = (/** @type {string} */ k) =>
    h('div', { class: `s-y__lane s-y__lane--${k}` }, h('p', { class: 's-y__name', text: names[k]?.short ?? k }), h('ol', { role: 'list' }, lanes[k].map((m) => h('li', { class: m === current ? 'is-current' : null }, h('span', { text: known(m.year) ? m.year : '?' }), ' ', m.title))));
  return [h('h2', { class: 's-h3', text: 'The timeline' }), h('div', { class: 's-y' }, h('div', { class: 's-y__top' }, lane('lifespring'), lane('imara')), lane('merged'))];
}

/** @param {any} m @param {import('../app.js').Page} page */
function ministryUpdates(m, page) {
  const posts = (store.data().posts?.posts ?? []).filter((/** @type {any} */ p) => p.ministry === m.slug);
  return [
    h('h2', { class: 's-h3', text: 'Updates from this ministry' }),
    posts.length ? h('ul', { class: 's-showing', role: 'list' }, posts.map((/** @type {any} */ p) => h('li', { class: 'is-on' }, icon('file-text'), h('span', { text: p.title })))) : h('p', { class: 's-field__help', text: 'No updates yet.' }),
    h('a', { class: 's-btn s-btn--outline s-btn--small', href: page.href('/studio/posts/') }, icon('plus'), 'Post an update'),
  ];
}
