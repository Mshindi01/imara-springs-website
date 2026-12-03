// @ts-check
/**
 * The Studio app (Part C1 prototype). Loaded by main.js on Studio pages (data-modules="studio").
 * Wires the shell (prototype bar, sidebar, sign-in state), then draws the current screen.
 * Each screen gets a Page: its root element, the form context, Preview, and the sections that
 * save on their own (units.js). A bar at the bottom saves every section at once.
 */
import * as store from './store.js';
import { h, icon, button, clear, modal, confirmDialog, when, enter } from './dom.js';
import { validate } from './form.js';
import { screenById, ROLES } from './schema.js';
import { clearPhotos } from './media.js';
import { refreshUnits, saveUnits } from './units.js';

/**
 * @typedef {object} Page
 * @property {HTMLElement} root
 * @property {any} screen
 * @property {import('./form.js').FormCtx} ctx
 * @property {(path?: string, href?: string) => void} preview
 * @property {(fn: () => string | null) => void} beforeSave
 * @property {() => void} saveAll       save every section with changes
 * @property {import('./units.js').LiveUnit[]} units   the sections that save on their own
 * @property {() => void} refresh       update the "Changed" markers (after a save or a redraw)
 * @property {(problems: { el: HTMLElement, message: string }[]) => void} showProblems
 * @property {(path: string) => string} href   a Studio or site path with the base path
 */

const SCREENS = {
  signin: () => import('./screens/signin.js'),
  dashboard: () => import('./screens/dashboard.js'),
  home: () => import('./screens/home.js'),
  media: () => import('./screens/media-library.js'),
  users: () => import('./screens/users.js'),
  removed: () => import('./screens/removed.js'),
  'history-log': () => import('./screens/history.js'),
};

export async function init() {
  const app = /** @type {HTMLElement | null} */ (document.querySelector('.studio-app'));
  const root = /** @type {HTMLElement | null} */ (document.querySelector('[data-studio-screen]'));
  if (!app || !root) return;
  const screen = screenById(app.dataset.screen ?? '');
  const statusEl = /** @type {HTMLElement} */ (document.querySelector('[data-studio-status]'));
  const actions = /** @type {HTMLElement} */ (document.querySelector('[data-studio-actions]'));
  const base = app.dataset.base ?? '';
  const href = (/** @type {string} */ p) => `${base}${p}`;

  /** A short message for screen-reader and sighted users alike. @param {string} msg @param {'ok' | 'warn' | 'info'} [tone] */
  const announce = (msg, tone = 'info') => {
    statusEl.textContent = '';
    statusEl.className = `studio-status studio-status--${tone}`;
    requestAnimationFrame(() => (statusEl.textContent = msg));
  };

  try {
    await store.init(app.dataset.seed ?? '');
  } catch (error) {
    clear(root).append(h('p', { class: 'studio-empty', text: 'The Studio couldn’t load its data. Check your connection and refresh the page.' }));
    console.error('[studio]', error);
    return;
  }

  wireShell(screen, href, announce);

  if (!screen) return;
  // a draft from before the two roles (admin, editor…): sign in again
  const user = store.user() && ROLES.some((r) => r.id === store.user()?.role) ? store.user() : null;
  if (!user && screen.id !== 'signin') {
    location.replace(href('/studio/'));
    return;
  }
  if (user && screen.id !== 'signin' && !screen.roles.includes(user.role)) {
    clear(root).append(
      h('div', { class: 'studio-empty' }, h('p', { text: `This screen isn’t part of the ${roleLabel(user.role)} role.` }), h('a', { class: 's-btn s-btn--primary', href: href('/studio/dashboard/') }, 'Back to the dashboard'))
    );
    return;
  }

  /** @type {(() => string | null)[]} */
  const guards = [];
  /** @type {Page} */
  const page = {
    root,
    screen,
    href,
    ctx: { screen, path: '', role: user?.role ?? 'church', validators: [], announce },
    beforeSave: (fn) => guards.push(fn),
    preview: (path, to) => openPreview(screen, href, path, to),
    saveAll: () => saveAll(),
    units: [],
    refresh: () => refresh(),
    showProblems: (p) => showProblems(p),
  };

  let queued = false;
  const refresh = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      refreshUnits(page.units);
      drawSaveAll();
    });
  };

  /** Save every section with changes (and anything else changed on this screen). */
  const saveAll = () => {
    const problems = validate(page.ctx.validators);
    for (const g of guards) {
      const msg = g();
      if (msg) problems.push({ el: /** @type {HTMLElement} */ (document.querySelector('[data-guard]') ?? root), message: msg });
    }
    showProblems(problems);
    if (problems.length) {
      announce(`Not saved yet: ${problems.length === 1 ? 'one thing needs' : `${problems.length} things need`} fixing.`, 'warn');
      return;
    }
    const changedUnits = page.units.filter((u) => u.el.isConnected && u.changed());
    if (changedUnits.length) saveUnits(page, changedUnits);
    // anything not inside a section (rare): save it too
    if (store.isDirty()) {
      const { ok } = store.save(screen.title, screen.id);
      if (!changedUnits.length) announce(ok ? `Saved on this device at ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}.` : 'Saved for now, but this browser won’t keep it after you close the page (storage is off).', ok ? 'ok' : 'warn');
    }
    refresh();
  };

  /* the bar at the bottom: only while something isn't saved */
  const saveAllText = h('p', { class: 's-saveall__text' });
  const saveAllBar = h(
    'div',
    { class: 's-saveall', role: 'region', 'aria-label': 'Unsaved changes', hidden: true },
    icon('pencil'),
    saveAllText,
    button('Undo all changes', {
      variant: 'ghost',
      small: true,
      iconName: 'undo-2',
      on: async () => {
        if (await confirmDialog('Undo all your changes?', 'Everything you haven’t saved on this screen goes back to how it was when you last saved.', 'Undo all changes')) {
          store.discard();
          location.reload();
        }
      },
    }),
    button('Save all sections', { variant: 'primary', iconName: 'save', on: () => saveAll() })
  );
  const drawSaveAll = () => {
    const n = page.units.filter((u) => u.el.isConnected && u.changed()).length;
    saveAllBar.hidden = !store.isDirty();
    saveAllText.textContent = n > 1 ? `${n} sections have changes that aren’t saved yet.` : n === 1 ? 'One section has changes that aren’t saved yet.' : 'You have changes that aren’t saved yet.';
  };

  /** @param {{ el: HTMLElement, message: string }[]} problems */
  const showProblems = (problems) => {
    document.querySelector('.s-problems')?.remove();
    if (!problems.length) return;
    const box = h(
      'div',
      { class: 's-problems', role: 'alert', tabindex: '-1' },
      h('h2', { text: 'Please check these before saving' }),
      h(
        'ul',
        {},
        problems.map((p) =>
          h('li', {}, h('a', { href: '#', on: { click: (/** @type {Event} */ e) => (e.preventDefault(), openTo(p.el), p.el.focus()) } }, p.message))
        )
      )
    );
    root.prepend(box);
    box.focus();
  };

  if (screen.kind !== 'custom' || screen.files?.length) {
    const dirtyChip = h('span', { class: 's-dirty', hidden: true }, 'Not saved yet');
    const previewBtn = screen.preview ? button('Preview', { iconName: 'eye', on: () => page.preview(), attrs: { 'data-screen-preview': '' } }) : null;
    actions.append(dirtyChip, previewBtn ?? '');
    root.after(saveAllBar);
    store.onChange(() => {
      dirtyChip.hidden = !store.isDirty();
      refresh();
    });
    window.addEventListener('beforeunload', (e) => {
      if (store.isDirty()) e.preventDefault();
    });
    // Ctrl/⌘ + S saves every section
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveAll();
      }
    });
  }

  if (store.seedChanged()) {
    root.before(h('p', { class: 's-note s-note--warn studio-seed-note' }, icon('info'), 'The website has been updated since you started this draft. Your changes are kept on top of the new version; check them in Preview.'));
  }

  clear(root);
  const loader = /** @type {Record<string, () => Promise<any>>} */ (SCREENS)[screen.id] ?? (screen.kind === 'collection' ? () => import('./screens/collection.js') : () => import('./screens/form-screen.js'));
  const mod = await loader();
  mod.render(page);
  enter(root);
  wireContext(screen, root);
}

/**
 * "You're editing: Locations › ImaraLIFE › Sermons › Sermon title": a slim sticky line
 * that follows the focus, so it's always clear which part of the website you're changing.
 * @param {any} screen @param {HTMLElement} root
 */
function wireContext(screen, root) {
  const bar = /** @type {HTMLElement | null} */ (document.querySelector('[data-studio-context]'));
  const topBar = /** @type {HTMLElement | null} */ (document.querySelector('.studio-bar'));
  if (!bar) return;
  const measure = () => document.documentElement.style.setProperty('--studio-bar-h', `${topBar?.offsetHeight ?? 0}px`);
  measure();
  window.addEventListener('resize', measure);
  const text = (/** @type {Element | null | undefined} */ el) => (el?.childNodes[0]?.textContent ?? el?.textContent ?? '').trim();
  root.addEventListener('focusin', (e) => {
    const t = /** @type {HTMLElement} */ (e.target);
    /** @type {string[]} */
    const trail = [screen.title];
    const item = root.querySelector('.s-editor__head .s-h2');
    if (item) trail.push(text(item));
    const card = t.closest('.s-card, .s-each__item');
    const heading = card?.querySelector('.s-h2:not([data-context-skip]), .s-h3');
    if (heading && card?.contains(heading) && text(heading) !== trail[trail.length - 1]) trail.push(text(heading).replace(/ \(\d+\)$/, ''));
    /** @type {string[]} */
    const lists = [];
    let d = t.closest('details');
    while (d && root.contains(d)) {
      const title = d.querySelector(':scope > summary .s-list__title');
      if (title) lists.unshift(text(title));
      d = d.parentElement?.closest('details') ?? null;
    }
    trail.push(...lists);
    const field = t.closest('.s-field');
    const label = field?.querySelector('.s-field__label, .s-switch-row__text');
    if (label && !t.matches('summary, summary *')) trail.push(text(label));
    clear(bar).append(
      h('span', { class: 's-context__lead', text: 'You’re editing' }),
      ...trail.map((x, i) => h(i === trail.length - 1 ? 'strong' : 'span', { class: 's-context__part', text: x }))
    );
    bar.hidden = trail.length < 2;
  });
}

/** @param {string} role */
export const roleLabel = (role) => ROLES.find((r) => r.id === role)?.label ?? role;

/** Open a <details> that hides an element, so focus can reach it. @param {HTMLElement} el */
function openTo(el) {
  let p = el.parentElement;
  while (p) {
    if (p instanceof HTMLDetailsElement) p.open = true;
    p = p.parentElement;
  }
}

/**
 * @param {any} screen @param {(p: string) => string} href @param {(msg: string, tone?: any) => void} announce
 */
function wireShell(screen, href, announce) {
  const user = store.user();
  const userEl = /** @type {HTMLElement | null} */ (document.querySelector('[data-studio-user]'));
  const reset = /** @type {HTMLButtonElement | null} */ (document.querySelector('[data-studio-reset]'));
  if (user && userEl) {
    userEl.hidden = false;
    clear(userEl).append(
      h('span', { text: `${user.name} · ${roleLabel(user.role)}` }),
      h('a', { href: href('/studio/'), class: 'studio-bar__link' }, 'Switch')
    );
  }
  if (reset) {
    reset.hidden = false;
    reset.addEventListener('click', async () => {
      if (!(await confirmDialog('Start again?', 'This clears every change made on this device, including photos added here, and goes back to the website as it is now.', 'Clear my changes'))) return;
      store.reset();
      await clearPhotos();
      announce('Cleared. You’re back to the website as it is now.', 'ok');
      setTimeout(() => location.reload(), 600);
    });
  }
  // Sidebar: only the screens this role can use
  if (user) {
    document.querySelectorAll('.studio-nav li[data-roles]').forEach((li) => {
      const roles = /** @type {HTMLElement} */ (li).dataset.roles?.split(' ') ?? [];
      /** @type {HTMLElement} */ (li).hidden = !roles.includes(user.role);
    });
    document.querySelectorAll('.studio-nav ul').forEach((ul) => {
      const visible = [...ul.children].some((li) => !(/** @type {HTMLElement} */ (li).hidden));
      /** @type {HTMLElement} */ (ul).hidden = !visible;
      const label = /** @type {HTMLElement | null} */ (ul.previousElementSibling);
      if (label?.classList.contains('studio-nav__group')) label.hidden = !visible;
    });
  }
  // Mobile: the menu folds away
  const toggle = /** @type {HTMLButtonElement | null} */ (document.querySelector('[data-studio-menu]'));
  const menu = document.getElementById('studio-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
    });
  }
  void screen;
}

/* ───────────── Preview ───────────── */

/** "locations.branches.1.give.paybill" → "Locations › SyokimauLIFE › Give › Paybill" @param {string} path */
export function friendlyPath(path) {
  const parts = path.split('.');
  /** @type {string[]} */
  const out = [];
  let o = store.data();
  for (const p of parts) {
    const next = o?.[p];
    if (/^\d+$/.test(p)) out.push(next?.name ?? next?.title ?? next?.label ?? next?.question ?? `#${Number(p) + 1}`);
    else out.push(p.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (c) => c.toUpperCase()));
    o = next;
  }
  return out.join(' › ');
}

/** @param {any} v */
const short = (v) => {
  if (v === undefined || v === null || v === '') return '(empty)';
  if (typeof v === 'object') return Array.isArray(v) ? `${v.length} item${v.length === 1 ? '' : 's'}` : '(details)';
  const s = String(v).replace(/<[^>]*>/g, '');
  return s.length > 80 ? `${s.slice(0, 80)}…` : s;
};

/**
 * The honest preview: the public page opens as it is now, beside the list of what you
 * changed on this device (the website itself changes only in C2).
 * @param {any} screen @param {(p: string) => string} href @param {string} [path] @param {string} [to]
 */
function openPreview(screen, href, path, to) {
  const list = store.changes(screen.files ?? []).filter((c) => !path || c.path.startsWith(path));
  const m = modal('Preview', { wide: true });
  const target = to ?? (screen.preview && !screen.preview.includes('{') ? screen.preview : null);
  m.body.append(
    h('p', { class: 's-note' }, icon('info'), 'In this prototype the website doesn’t change yet. Open the page to see where things go, and check your changes in the list. In the finished Studio, Preview shows the page with your changes in place.'),
    target ? h('p', {}, h('a', { class: 's-btn s-btn--primary', href: href(target), target: '_blank', rel: 'noopener' }, icon('external-link'), 'Open the page', h('span', { class: 'sr-only', text: ' (opens in a new tab)' }))) : null,
    h('h3', { class: 's-h3', text: list.length ? `Changed on this device (${list.length})` : 'No changes on this screen yet' }),
    list.length
      ? h(
          'table',
          { class: 's-table' },
          h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'What' }), h('th', { scope: 'col', text: 'Was' }), h('th', { scope: 'col', text: 'Now' }))),
          h(
            'tbody',
            {},
            list.slice(0, 60).map((c) => h('tr', {}, h('th', { scope: 'row', text: friendlyPath(c.path) }), h('td', { text: short(c.before) }), h('td', { text: short(c.after) })))
          )
        )
      : null
  );
}

export { when };
