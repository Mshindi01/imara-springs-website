// @ts-check
/**
 * The Studio field kit: draws a form from schema field definitions (schema.js) and edits
 * the data object in place (store.touch() marks the work as changed).
 *
 * Types: text · textarea · rich · number · date · datetime · select · switch · link · phone ·
 * schedule · tags · bump · file · youtube · media · live · group · list · blocks
 * A field with `showIf: { key, is }` shows only while another field of the same object has
 * that value (e.g. the PDF file only when the type is PDF).
 * Lists: add, remove (→ Recently removed), Move up / Move down buttons (keyboard) and drag.
 */
import * as store from './store.js';
import { h, icon, button, nextId, clear } from './dom.js';
import { mediaField, youtubeId, youtubeField } from './media.js';

/**
 * @typedef {object} FormCtx
 * @property {any} screen      the schema screen
 * @property {string} path     absolute data path of the object being edited
 * @property {string} [group]  the collection group path (for fields with `only`)
 * @property {string} role
 * @property {Validator[]} validators
 * @property {(msg: string, tone?: 'ok' | 'warn' | 'info') => void} announce
 */
/** @typedef {{ el: HTMLElement, check: () => string | null, error: HTMLElement }} Validator */

const WHATSAPP = /(?:whatsapp\.com|wa\.me\/|whatsapp:\/\/)/i;
export const isPending = (/** @type {any} */ v) => typeof v === 'string' && /^\s*\[(?:CONFIRM|Draft)/i.test(v);

/* ───────────── options ───────────── */

/** @param {string} from @returns {{ value: any, label: string }[]} */
export function optionsFrom(from) {
  const d = store.data();
  const branches = (d.locations?.branches ?? []).map((/** @type {any} */ b) => ({ value: b.slug, label: b.name }));
  switch (from) {
    case 'branches':
      return branches;
    case 'branchesAll':
      return [{ value: 'all', label: 'All locations' }, ...branches];
    case 'ministries':
      return (d.ministries?.ministries ?? []).map((/** @type {any} */ m) => ({ value: m.slug, label: m.name }));
    case 'ministryKinds': {
      const kinds = new Map();
      for (const m of d.ministries?.ministries ?? []) if (m.kind) kinds.set(m.kind, m.name);
      for (const e of d.events?.events ?? []) if (e.ministry && !kinds.has(e.ministry)) kinds.set(e.ministry, e.ministry.replace(/-/g, ' ').replace(/^\w/, (/** @type {string} */ c) => c.toUpperCase()));
      return [...kinds].map(([value, label]) => ({ value, label }));
    }
    case 'lineages':
      return Object.entries(d.about?.history?.lineages ?? {}).map(([value, l]) => ({ value, label: /** @type {any} */ (l).name }));
    case 'resources':
      return (d.resources?.resources ?? []).map((/** @type {any} */ r) => ({ value: r.id, label: r.title }));
    default:
      return [];
  }
}

/** The label for a value of a select field (lists, summaries). @param {any} field @param {any} value */
export function optionLabel(field, value) {
  const opts = field.options ?? (field.optionsFrom ? optionsFrom(field.optionsFrom) : []);
  return opts.find((/** @type {any} */ o) => o.value === value)?.label ?? value;
}

/* ───────────── validation ───────────── */

/** @param {string} v @param {boolean} [required] */
export function linkProblem(v, required = false) {
  const value = (v ?? '').trim();
  if (!value || isPending(value)) return required && !value ? 'Add a link.' : null;
  if (WHATSAPP.test(value)) return 'WhatsApp links are never shown on the website (privacy).';
  if (/^(?:https:\/\/|tel:|mailto:)/i.test(value)) {
    try {
      if (/^https:/i.test(value)) new URL(value);
      return null;
    } catch {
      return 'This link doesn’t look right. Copy it again from the address bar.';
    }
  }
  if (/^http:\/\//i.test(value)) return 'Use the secure link (starting https://).';
  if (/^\/[a-z0-9\-/#?=&]*$/i.test(value)) return null;
  return 'Links start with https:// (another website) or / (a page on our website).';
}

/** Run every validator still on the page. @param {Validator[]} validators */
export function validate(validators) {
  /** @type {{ el: HTMLElement, message: string }[]} */
  const problems = [];
  for (const v of validators) {
    if (!v.el.isConnected) continue;
    const message = v.check();
    v.el.setAttribute('aria-invalid', message ? 'true' : 'false');
    v.error.textContent = message ?? '';
    v.error.hidden = !message;
    if (message) problems.push({ el: v.el, message });
  }
  return problems;
}

/* ───────────── the field wrapper ───────────── */

/**
 * @param {any} field @param {string} id @param {HTMLElement} control @param {any} value
 * @param {{ hint?: string, counter?: HTMLElement | null, locked?: string | null, error: HTMLElement, legend?: boolean }} o
 */
function wrap(field, id, control, value, o) {
  const pending = isPending(value);
  const label = h(
    o.legend ? 'legend' : 'label',
    { class: 's-field__label', for: o.legend ? null : id },
    field.label,
    field.required ? h('span', { class: 's-field__req', text: ' (needed)' }) : null,
    pending ? h('span', { class: 's-badge s-badge--warn', text: 'Still to confirm' }) : null
  );
  const help = field.help ? h('p', { class: 's-field__help', id: `${id}-help`, text: field.help }) : null;
  const where = field.shows ? whereLine(field.shows, `${id}-where`) : null;
  const described = [help && `${id}-help`, where && `${id}-where`].filter(Boolean).join(' ');
  if (described && control.setAttribute) control.setAttribute('aria-describedby', described);
  return h(
    o.legend ? 'fieldset' : 'div',
    { class: ['s-field', `s-field--${field.type}`, o.locked && 's-field--locked'], 'data-key': field.key },
    label,
    where,
    help,
    control,
    o.counter ?? null,
    o.locked ? h('p', { class: 's-field__help', text: o.locked }) : null,
    o.error
  );
}

const errorEl = () => h('p', { class: 's-field__error', hidden: true, role: 'alert' });

/** "On the website: …": where a field appears on the public site. @param {string} text @param {string} [id] */
export const whereLine = (text, id) => h('p', { class: 's-field__where', id }, icon('map-pin'), h('span', {}, h('strong', { text: 'On the website: ' }), text));

/**
 * A small list tool with a visible word (Up / Down / Remove), not just an icon.
 * @param {string} word @param {string} iconName @param {string} label  full name for screen readers
 * @param {() => void} on @param {{ disabled?: boolean, danger?: boolean, data?: Record<string, string> }} [o]
 */
export const tool = (word, iconName, label, on, o = {}) =>
  h(
    'button',
    { type: 'button', class: ['s-tool', o.danger && 's-tool--danger'], 'aria-label': label, disabled: o.disabled, dataset: o.data ?? null, on: { click: (/** @type {Event} */ e) => (e.preventDefault(), on()) } },
    icon(iconName),
    h('span', { class: 's-tool__word', 'aria-hidden': 'true', text: word })
  );

/* ───────────── one field ───────────── */

/**
 * Draw one field bound to obj[field.key].
 * @param {any} field @param {any} obj @param {FormCtx} ctx
 * @returns {HTMLElement | null}
 */
export function renderField(field, obj, ctx) {
  const el = drawField(field, obj, ctx);
  // the data path, so the section can mark the fields that changed since the last save
  if (el && !el.dataset.path) el.dataset.path = ctx.path ? `${ctx.path}.${field.key}` : field.key;
  return el;
}

/** @param {any} field @param {any} obj @param {FormCtx} ctx @returns {HTMLElement | null} */
function drawField(field, obj, ctx) {
  if (field.only && field.only !== ctx.group) return null;
  const id = nextId();
  const value = store.get(field.key, obj);
  const write = (/** @type {any} */ v) => {
    store.set(field.key, v, obj);
    store.touch();
  };
  const locked = field.roles && !field.roles.includes(ctx.role) ? 'Only a church editor can change this.' : null;
  const error = errorEl();
  /** @param {HTMLElement} el @param {() => string | null} check */
  const validator = (el, check) => ctx.validators.push({ el, check, error });

  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'number':
    case 'phone': {
      const isArea = field.type === 'textarea';
      const control = h(isArea ? 'textarea' : 'input', {
        id,
        class: 's-input',
        type: isArea ? null : field.type === 'number' ? 'number' : field.type === 'phone' ? 'tel' : 'text',
        rows: isArea ? Math.min(8, Math.max(3, Math.ceil(String(value ?? '').length / 70))) : null,
        maxlength: field.max && field.type !== 'number' ? field.max : null,
        min: field.type === 'number' ? field.min ?? null : null,
        max: field.type === 'number' ? field.max ?? null : null,
        inputmode: field.type === 'phone' ? 'tel' : field.pattern ? 'numeric' : null,
        autocomplete: 'off',
        disabled: Boolean(locked),
        value: value ?? '',
      });
      const counter = field.max && field.type !== 'number' ? h('p', { class: 's-field__count', 'aria-hidden': 'true' }) : null;
      const count = () => counter && (counter.textContent = `${String(control.value).length} / ${field.max}`);
      count();
      control.addEventListener('input', () => {
        write(field.type === 'number' ? (control.value === '' ? null : Number(control.value)) : control.value);
        count();
      });
      validator(control, () => {
        const v = String(control.value).trim();
        if (field.required && !v) return 'This is needed.';
        if (!v || isPending(v)) return null;
        if (field.type === 'phone' && !/^(?:\+?254|0)\d{8,9}$/.test(v.replace(/[\s-]/g, ''))) return 'Use a Kenyan number, e.g. 0724 270 769.';
        if (field.pattern && !new RegExp(field.pattern).test(v)) return field.help ?? 'Check this value.';
        return null;
      });
      return wrap(field, id, control, value, { counter, locked, error });
    }

    case 'rich': {
      const control = richEditor(id, value ?? '', write);
      return wrap(field, id, control, value, { locked, error });
    }

    case 'date':
    case 'datetime': {
      const dt = field.type === 'datetime';
      const control = h('input', {
        id,
        class: 's-input s-input--short',
        type: dt ? 'datetime-local' : 'date',
        value: value && !isPending(value) ? String(value).slice(0, dt ? 16 : 10) : '',
        disabled: Boolean(locked),
      });
      control.addEventListener('change', () => write(control.value ? (dt ? `${control.value}:00+03:00` : control.value) : ''));
      validator(control, () => (field.required && !control.value ? 'Choose a date.' : null));
      return wrap(field, id, control, value, { locked, error });
    }

    case 'select': {
      let opts = field.options ?? optionsFrom(field.optionsFrom);
      // a branch editor posts for their own location only
      const own = store.user()?.branch;
      if (field.key === 'branch' && ctx.role === 'branch' && own) opts = opts.filter((/** @type {any} */ o) => o.value === own);
      const known = opts.some((/** @type {any} */ o) => o.value === value);
      const control = h(
        'select',
        { id, class: 's-input s-input--short', disabled: Boolean(locked) },
        field.empty ? h('option', { value: '', text: field.empty }) : null,
        !known && value ? h('option', { value, text: `${value} (not in the list)` }) : null,
        opts.map((/** @type {any} */ o) => h('option', { value: o.value, text: o.label }))
      );
      control.value = value ?? '';
      control.addEventListener('change', () => write(control.value === '' && field.empty ? null : control.value));
      return wrap(field, id, control, value, { locked, error });
    }

    case 'switch': {
      const control = h('input', { id, class: 's-switch', type: 'checkbox', role: 'switch', checked: Boolean(value), disabled: Boolean(locked) });
      control.addEventListener('change', () => write(control.checked));
      const row = h('label', { class: 's-switch-row', for: id }, control, h('span', { class: 's-switch-row__text', text: field.label }));
      return h('div', { class: ['s-field', 's-field--switch', locked && 's-field--locked'], 'data-key': field.key }, row, field.shows ? whereLine(field.shows) : null, field.help ? h('p', { class: 's-field__help', text: field.help }) : null, locked ? h('p', { class: 's-field__help', text: locked }) : null);
    }

    case 'link': {
      const control = h('input', { id, class: 's-input', type: 'text', inputmode: 'url', spellcheck: 'false', autocomplete: 'off', placeholder: 'https://… or /page/', value: value ?? '', disabled: Boolean(locked) });
      const test = h('a', { class: 's-field__test', target: '_blank', rel: 'noopener', hidden: true }, 'Test the link', h('span', { class: 'sr-only', text: ' (opens in a new tab)' }));
      const sync = () => {
        const v = String(control.value).trim();
        const ok = v && !isPending(v) && !linkProblem(v);
        test.hidden = !ok;
        if (ok) test.setAttribute('href', v.startsWith('/') ? `${store.basePath()}${v}` : v);
      };
      sync();
      control.addEventListener('input', () => {
        write(control.value.trim());
        sync();
      });
      validator(control, () => linkProblem(control.value, field.required));
      return wrap(field, id, h('div', { class: 's-inline' }, control, test), value, { locked, error });
    }

    case 'schedule': {
      const name = nextId('sch');
      const now = h('input', { type: 'radio', name, id: `${id}-now`, checked: !value });
      const later = h('input', { type: 'radio', name, id: `${id}-later`, checked: Boolean(value) });
      const at = h('input', { id, class: 's-input s-input--short', type: 'datetime-local', value: value ? String(value).slice(0, 16) : '', hidden: !value, 'aria-label': 'Publish on' });
      const sync = () => {
        at.hidden = !later.checked;
        write(later.checked && at.value ? `${at.value}:00+03:00` : '');
      };
      now.addEventListener('change', sync);
      later.addEventListener('change', () => {
        sync();
        at.focus();
      });
      at.addEventListener('change', sync);
      validator(at, () => (later.checked && !at.value ? 'Choose when to publish it.' : null));
      const control = h(
        'div',
        { class: 's-choice' },
        h('label', { for: `${id}-now` }, now, ' Publish when I save'),
        h('label', { for: `${id}-later` }, later, ' Publish later'),
        at
      );
      return wrap(field, id, control, null, { error, legend: true });
    }

    case 'tags': {
      const chosen = new Set(Array.isArray(value) ? value : []);
      const opts = field.options ?? optionsFrom(field.optionsFrom);
      const control = h(
        'div',
        { class: 's-choice' },
        opts.map((/** @type {any} */ o) => {
          const cb = h('input', { type: 'checkbox', id: `${id}-${o.value}`, checked: chosen.has(o.value) });
          cb.addEventListener('change', () => {
            cb.checked ? chosen.add(o.value) : chosen.delete(o.value);
            write([...chosen]);
          });
          return h('label', { for: `${id}-${o.value}` }, cb, ` ${o.label}`);
        })
      );
      if (field.required) validator(control, () => (chosen.size ? null : `Tick at least one: ${field.label.toLowerCase()}.`));
      return wrap(field, id, control, null, { error, legend: true });
    }

    case 'bump': {
      const current = h('strong', { text: String(value ?? 1) });
      const control = h(
        'div',
        { class: 's-inline' },
        h('span', {}, 'Version ', current),
        button('Ask everyone again', {
          small: true,
          on: () => {
            write((Number(store.get(field.key, obj)) || 1) + 1);
            current.textContent = String(store.get(field.key, obj));
            ctx.announce('Everyone will be asked again after you save.');
          },
        })
      );
      return wrap(field, id, control, null, { error, legend: true });
    }

    case 'file': {
      // No `accept` filter on purpose: if someone picks a Word file or slides, we tell them why it can't go in
      const pdfOnly = field.accept === 'application/pdf';
      const input = h('input', { id, type: 'file', class: 's-file' });
      const name = h('span', { class: 's-file__name', text: value ? String(value).split('/').pop() : 'No file yet' });
      input.addEventListener('change', () => {
        const f = input.files?.[0];
        if (!f) return;
        const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (pdfOnly && !isPdf) {
          const ext = (f.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toUpperCase();
          error.textContent = `${ext ? `${ext} files aren’t` : 'This type of file isn’t'} supported. Only PDF files can be added: save or export it as a PDF first (in Word or PowerPoint: File › Save As › PDF), then choose it again.${field.linkHint ? ` ${field.linkHint}` : ''}`;
          error.hidden = false;
          input.setAttribute('aria-invalid', 'true');
          input.value = '';
          ctx.announce('That file type isn’t supported. Please convert it to PDF first.', 'warn');
          return;
        }
        error.hidden = true;
        input.setAttribute('aria-invalid', 'false');
        write(`docs/${slugify(f.name.replace(/\.pdf$/i, ''))}.pdf`);
        name.textContent = `${f.name} (${Math.round(f.size / 1024)} KB)`;
      });
      const control = h(
        'div',
        { class: 's-inline' },
        name,
        h('label', { class: 's-btn s-btn--outline s-btn--small', for: id }, icon('upload'), pdfOnly ? 'Choose a PDF' : 'Choose a file'),
        input,
        pdfOnly ? h('span', { class: 's-field__help', text: 'PDF files only.' }) : null
      );
      return wrap(field, id, control, value, { error, legend: true, hint: '' });
    }

    case 'youtube': {
      const control = youtubeField(id, value, (/** @type {string} */ url) => write(field.store === 'id' ? youtubeId(url) ?? '' : url), (/** @type {string} */ title) => {
        if (field.store === 'id' && title && !obj.title) {
          obj.title = title;
          store.touch();
          ctx.announce('The title was filled in from YouTube.');
        }
      });
      validator(control.querySelector('input'), () => {
        const v = control.querySelector('input').value.trim();
        if (field.required && !v) return 'Paste a YouTube link.';
        if (v && !youtubeId(v)) return 'This isn’t a YouTube video link.';
        return null;
      });
      return wrap(field, id, control, value, { error, legend: true });
    }

    case 'media': {
      const control = mediaField(field, value, write, ctx);
      return wrap(field, id, control, value, { locked, error, legend: true });
    }

    case 'live':
      return wrap(field, id, liveControl(id, obj, field, ctx), null, { error, legend: true });

    case 'group': {
      let inner = store.get(field.key, obj);
      if (!inner || typeof inner !== 'object') {
        inner = {};
        store.set(field.key, inner, obj);
      }
      return h('fieldset', { class: 's-group', 'data-key': field.key }, h('legend', { class: 's-field__label', text: field.label }), field.shows ? whereLine(field.shows) : null, renderFields(field.fields, inner, { ...ctx, path: `${ctx.path}.${field.key}` }));
    }

    case 'list':
    case 'blocks':
      return listField(field, obj, ctx);

    default:
      return h('p', { text: `(${field.type}: not drawn yet)` });
  }
}

/**
 * Draw a set of fields.
 * @param {any[]} fields @param {any} obj @param {FormCtx} ctx
 */
export function renderFields(fields, obj, ctx) {
  const els = fields.map((f) => renderField(f, obj, ctx));
  const box = h('div', { class: 's-fields' }, els);
  const conditional = fields.map((f, i) => [f, els[i]]).filter(([f, el]) => f.showIf && el);
  if (conditional.length) {
    const sync = () => conditional.forEach(([f, el]) => (el.hidden = store.get(f.showIf.key, obj) !== f.showIf.is));
    sync();
    box.addEventListener('change', sync);
  }
  return box;
}

/* ───────────── lists ───────────── */

/** Block types for the block editor. */
const BLOCK_TYPES = {
  p: { label: 'Paragraph', icon: 'file-text', template: { type: 'p', text: '' }, fields: [{ key: 'text', label: 'Paragraph', type: 'rich' }] },
  image: {
    label: 'Photo',
    icon: 'image',
    template: { type: 'image', image: null, caption: '' },
    fields: [
      { key: 'image', label: 'Photo', type: 'media', ratio: '3:2', photoOnly: true },
      { key: 'caption', label: 'Caption', type: 'text', max: 140 },
    ],
  },
  youtube: {
    label: 'YouTube video',
    icon: 'play',
    template: { type: 'youtube', url: '', title: '' },
    fields: [
      { key: 'url', label: 'YouTube link', type: 'youtube' },
      { key: 'title', label: 'Video title', type: 'text', max: 90 },
    ],
  },
  quote: {
    label: 'Pull quote',
    icon: 'quote',
    template: { type: 'quote', text: '', cite: '' },
    fields: [
      { key: 'text', label: 'Quote', type: 'textarea', max: 280 },
      { key: 'cite', label: 'Who said it', type: 'text', max: 60 },
    ],
  },
};

/** @param {any} item @param {any} field @param {number} i */
function itemTitle(item, field, i) {
  if (field.type === 'blocks') {
    const t = /** @type {any} */ (BLOCK_TYPES)[item?.type]?.label ?? 'Block';
    const text = stripTags(item?.text ?? item?.caption ?? item?.title ?? '');
    return text ? `${t}: ${text.slice(0, 60)}${text.length > 60 ? '…' : ''}` : t;
  }
  if (field.of) return '';
  const raw = field.title ? store.get(field.title, item) : '';
  const sub = field.fields?.find((/** @type {any} */ f) => f.key === field.title);
  const v = sub?.type === 'select' ? optionLabel(sub, raw) : raw;
  return v && !isPending(v) ? String(v) : `${field.itemLabel ?? 'Item'} ${i + 1}`;
}

/**
 * A repeatable list: add, remove, reorder (buttons + drag). `of` lists hold plain values.
 * @param {any} field @param {any} obj @param {FormCtx} ctx
 */
function listField(field, obj, ctx) {
  let arr = store.get(field.key, obj);
  if (!Array.isArray(arr)) {
    arr = [];
    store.set(field.key, arr, obj);
  }
  const listPath = `${ctx.path}.${field.key}`;
  const ul = h('ol', { class: ['s-list', field.type === 'blocks' && 's-list--blocks'], role: 'list' });
  /** @type {number | null} */
  let dragFrom = null;
  /** @type {Set<number>} */
  const open = new Set();
  const fields = field.onlyKeys ? field.fields.filter((/** @type {any} */ f) => arr.some((/** @type {any} */ it) => it && f.key in it)) : field.fields;

  /** @param {number} from @param {number} to @param {string} [focusSel] */
  const move = (from, to, focusSel) => {
    if (to < 0 || to >= arr.length) return;
    const [it] = arr.splice(from, 1);
    arr.splice(to, 0, it);
    store.touch();
    const wasOpen = open.has(from);
    open.delete(from);
    if (wasOpen) open.add(to);
    draw();
    ctx.announce(`Moved to position ${to + 1} of ${arr.length}.`);
    if (focusSel) /** @type {HTMLElement | null} */ (ul.children[to]?.querySelector(focusSel))?.focus();
  };

  /** @param {number} i */
  const remove = (i) => {
    const [it] = arr.splice(i, 1);
    store.trash({ path: listPath, index: i, item: it, label: itemTitle(it, field, i) || field.label, screen: ctx.screen.id });
    open.clear();
    draw();
    ctx.announce('Removed. You can put it back from Recently removed.');
    /** @type {HTMLElement | null} */ (ul.children[Math.min(i, arr.length - 1)]?.querySelector('summary, input, textarea') ?? addBar.querySelector('button'))?.focus();
  };

  const draw = () => {
    clear(ul);
    arr.forEach((item, i) => {
      const name = itemTitle(item, field, i) || `${field.label} ${i + 1}`;
      const tools = h(
        'span',
        { class: 's-list__tools' },
        field.fixed && !field.sortable && field.type !== 'blocks' && !field.of ? null : [
          tool('Up', 'arrow-up', `Move "${name}" up`, () => move(i, i - 1, '[data-up]'), { disabled: i === 0, data: { up: '' } }),
          tool('Down', 'arrow-down', `Move "${name}" down`, () => move(i, i + 1, '[data-down]'), { disabled: i === arr.length - 1, data: { down: '' } }),
        ],
        field.fixed ? null : tool('Remove', 'trash-2', `Remove "${name}"`, () => remove(i), { danger: true })
      );
      const grip = field.fixed && !field.sortable && field.type !== 'blocks' && !field.of ? null : h('span', { class: 's-list__grip', 'aria-hidden': 'true', draggable: 'true' }, icon('grip-vertical'));

      /** @type {HTMLElement} */
      let li;
      if (field.of) {
        const sub = { key: String(i), label: `${field.label} ${i + 1}`, type: field.of, ratio: field.ratio, max: field.max };
        const control = renderField(sub, arr, { ...ctx, path: listPath });
        li = h('li', { class: 's-list__item s-list__item--flat' }, grip, h('div', { class: 's-list__flat' }, control), tools);
      } else {
        const variant = field.type === 'blocks' ? /** @type {any} */ (BLOCK_TYPES)[item?.type] : null;
        const sub = variant ? variant.fields : fields;
        const titleEl = h('span', { class: 's-list__title', text: itemTitle(item, field, i) });
        const details = h(
          'details',
          { class: 's-list__details', open: open.has(i) || null },
          h('summary', { class: 's-list__summary' }, grip, variant ? icon(variant.icon) : null, titleEl, tools),
          renderFields(sub ?? [], item, { ...ctx, path: `${listPath}.${i}` })
        );
        details.addEventListener('toggle', () => (details.open ? open.add(i) : open.delete(i)));
        details.addEventListener('input', () => (titleEl.textContent = itemTitle(item, field, i)));
        li = h('li', { class: 's-list__item' }, details);
      }
      li.addEventListener('dragstart', (/** @type {DragEvent} */ e) => {
        dragFrom = i;
        li.classList.add('is-dragging');
        e.dataTransfer?.setData('text/plain', String(i));
      });
      li.addEventListener('dragend', () => li.classList.remove('is-dragging'));
      li.addEventListener('dragover', (/** @type {DragEvent} */ e) => {
        if (dragFrom === null) return;
        e.preventDefault();
        li.classList.add('is-over');
      });
      li.addEventListener('dragleave', () => li.classList.remove('is-over'));
      li.addEventListener('drop', (/** @type {DragEvent} */ e) => {
        e.preventDefault();
        li.classList.remove('is-over');
        if (dragFrom !== null && dragFrom !== i) move(dragFrom, i);
        dragFrom = null;
      });
      ul.append(li);
    });
    empty.hidden = arr.length > 0;
  };

  /** @param {any} template */
  const add = (template) => {
    arr.push(structuredClone(template));
    open.add(arr.length - 1);
    store.touch();
    draw();
    const last = /** @type {HTMLElement | null} */ (ul.lastElementChild?.querySelector('input, textarea, [contenteditable], select'));
    last?.focus();
    ctx.announce('Added.');
  };

  const empty = h('p', { class: 's-list__empty', text: 'Nothing here yet.' });
  const addBar = h(
    'div',
    { class: 's-list__add' },
    field.fixed
      ? null
      : field.type === 'blocks'
        ? Object.values(BLOCK_TYPES).map((b) => button(b.label, { small: true, iconName: b.icon, on: () => add(b.template) }))
        : button(field.add ?? 'Add', { small: true, iconName: 'plus', on: () => add(field.of ? (field.of === 'media' ? null : '') : field.template ?? Object.fromEntries(fields.map((/** @type {any} */ f) => [f.key, '']))) })
  );
  draw();
  return h(
    'fieldset',
    { class: ['s-field', 's-field--list'], 'data-key': field.key },
    h('legend', { class: 's-field__label', text: field.label }),
    field.shows ? whereLine(field.shows) : null,
    field.help ? h('p', { class: 's-field__help', text: field.help }) : null,
    ul,
    empty,
    addBar
  );
}

/* ───────────── rich text (bold · italic · links, nothing else) ───────────── */

/** @param {string} s */
const stripTags = (s) => String(s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

/**
 * Keep only <strong>/<b>, <em>/<i>, <a href="https:…"> and <br>; everything else becomes text.
 * @param {Node} root
 */
export function sanitize(root) {
  const out = document.createElement('div');
  /** @param {Node} node @param {Node} into */
  const walk = (node, into) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) into.appendChild(document.createTextNode(child.textContent ?? ''));
      else if (child instanceof HTMLElement) {
        const tag = child.tagName.toLowerCase();
        /** @type {HTMLElement | null} */
        let el = null;
        if (tag === 'b' || tag === 'strong') el = document.createElement('strong');
        else if (tag === 'i' || tag === 'em') el = document.createElement('em');
        else if (tag === 'br') {
          into.appendChild(document.createElement('br'));
          continue;
        } else if (tag === 'a') {
          const href = child.getAttribute('href') ?? '';
          if (!linkProblem(href)) {
            el = document.createElement('a');
            el.setAttribute('href', href);
          }
        }
        if (el) {
          walk(child, el);
          into.appendChild(el);
        } else walk(child, into);
      }
    }
  };
  walk(root, out);
  return out.innerHTML;
}

/**
 * @param {string} id @param {string} value @param {(v: string) => void} write
 */
function richEditor(id, value, write) {
  const area = h('div', { id, class: 's-input s-rich', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true' });
  if (/<[a-z][\s\S]*>/i.test(value)) {
    const tmp = document.createElement('div');
    tmp.innerHTML = value; // parsed in a detached node, then rebuilt with the safe tags only
    area.innerHTML = sanitize(tmp);
  } else area.textContent = value;
  const save = () => write(sanitize(area));
  area.addEventListener('input', save);
  area.addEventListener('paste', (/** @type {ClipboardEvent} */ e) => {
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData?.getData('text/plain') ?? '');
  });
  const cmd = (/** @type {string} */ name, /** @type {string} */ label, /** @type {string} */ text, /** @type {string | undefined} */ arg) =>
    h('button', {
      type: 'button',
      class: 's-rich__btn',
      'aria-label': label,
      on: {
        mousedown: (/** @type {Event} */ e) => e.preventDefault(),
        click: () => {
          area.focus();
          if (name === 'createLink') {
            const url = window.prompt('Paste the link (https://… or /page/)');
            if (!url || linkProblem(url)) return;
            document.execCommand('createLink', false, url);
          } else document.execCommand(name, false, arg);
          save();
        },
      },
    }, text);
  return h('div', { class: 's-rich-wrap' }, h('div', { class: 's-rich__bar', role: 'toolbar', 'aria-label': 'Text style' }, cmd('bold', 'Bold', 'B'), cmd('italic', 'Italic', 'I'), cmd('createLink', 'Add a link', 'Link'), cmd('unlink', 'Remove the link', 'Unlink')), area);
}

/* ───────────── "We're live" ───────────── */

/** @param {string} id @param {any} branch @param {any} field @param {FormCtx} ctx */
function liveControl(id, branch, field, ctx) {
  const box = h('div', { class: 's-live' });
  const draw = () => {
    clear(box);
    const live = branch.live ?? (branch.live = { url: '', title: '' });
    const on = Boolean(youtubeId(live.url));
    if (on) {
      const ends = live.expiresAt ? new Date(live.expiresAt) : null;
      box.append(
        h('p', { class: 's-live__state s-live__state--on' }, h('span', { class: 's-live__dot', 'aria-hidden': 'true' }), 'Live now: ', h('strong', { text: live.title || live.url })),
        h('p', { class: 's-field__help', text: ends ? `The live player ends by itself at ${ends.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}, in case anyone forgets.` : 'The live player ends by itself 4 hours after you go live.' }),
        button('End live', {
          variant: 'danger',
          iconName: 'x',
          on: () => {
            branch.live = { url: '', title: '' };
            store.touch();
            draw();
            ctx.announce('Live ended. The player is gone from the website once you save.');
          },
        })
      );
    } else {
      const url = h('input', { id, class: 's-input', type: 'text', inputmode: 'url', placeholder: 'https://youtube.com/live/…', 'aria-label': 'YouTube live link' });
      const title = h('input', { class: 's-input', type: 'text', maxlength: 90, placeholder: 'Service title (optional)', 'aria-label': 'Service title' });
      const err = h('p', { class: 's-field__error', hidden: true, role: 'alert' });
      box.append(
        url,
        title,
        err,
        button('Go live', {
          variant: 'primary',
          iconName: 'radio',
          on: () => {
            if (!youtubeId(url.value)) {
              err.textContent = 'Paste the YouTube link of the live stream first.';
              err.hidden = false;
              url.focus();
              return;
            }
            branch.live = { url: url.value.trim(), title: title.value.trim(), startedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 4 * 36e5).toISOString() };
            store.touch();
            draw();
            ctx.announce('You’re live. Save to show the player on the website.');
          },
        })
      );
    }
  };
  draw();
  void field;
  return box;
}

/** @param {string} value */
export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
