// @ts-check
/**
 * Tiny DOM helpers for the Studio. Text always goes in as textContent (never innerHTML),
 * so nothing typed into a form can become markup.
 */
import { ease, prefersReduced } from '../motion/tokens.js';

/**
 * h('button', { class: 'btn', type: 'button', on: { click } }, 'Save')
 * Props: class (string | array), text, html: never. on: { event: handler }, dataset: {}, anything
 * else becomes an attribute (true → bare attribute; false / null / undefined → omitted).
 * @param {string} tag
 * @param {Record<string, any> | null} [props]
 * @param {...any} children  strings, nodes, arrays, null/false (skipped)
 * @returns {any}
 */
export function h(tag, props, ...children) {
  const el = tag === 'svg' || tag === 'use' ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', Array.isArray(v) ? v.filter(Boolean).join(' ') : v);
    else if (k === 'text') el.textContent = String(v);
    else if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'dataset') Object.assign(/** @type {HTMLElement} */ (el).dataset, v);
    else if (k === 'value' && 'value' in el) /** @type {any} */ (el).value = v;
    else if (k === 'checked' || k === 'selected' || k === 'disabled' || k === 'hidden') /** @type {any} */ (el)[k] = Boolean(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

/** @param {Element} el @param {any[]} children */
function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false || c === true) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** The sprite URL (with its ?v= hash), from the shell. */
const sprite = () => /** @type {HTMLElement} */ (document.querySelector('[data-sprite]'))?.dataset.sprite ?? '';

/**
 * A decorative icon from our sprite.
 * @param {string} name
 */
export function icon(name) {
  const svg = h('svg', { class: 'icon', 'aria-hidden': 'true', focusable: 'false' });
  const use = h('use');
  const [file, query] = sprite().split('?');
  use.setAttribute('href', `${file}${query ? `?${query}` : ''}#i-${name}`);
  svg.append(use);
  return svg;
}

/**
 * A button. variant: primary | outline | ghost | danger | link
 * @param {string} label
 * @param {{ variant?: string, iconName?: string, on?: () => void, type?: string, small?: boolean, attrs?: Record<string, any> }} [o]
 */
export function button(label, o = {}) {
  return h(
    'button',
    {
      type: o.type ?? 'button',
      class: ['s-btn', `s-btn--${o.variant ?? 'outline'}`, o.small && 's-btn--small'],
      on: o.on ? { click: o.on } : null,
      ...(o.attrs ?? {}),
    },
    o.iconName ? icon(o.iconName) : null,
    h('span', { text: label })
  );
}

let uid = 0;
/** A unique id for label ↔ control pairs. @param {string} [prefix] */
export const nextId = (prefix = 'f') => `${prefix}-${++uid}`;

/** Remove every child. @param {Element} el */
export const clear = (el) => {
  while (el.firstChild) el.firstChild.remove();
  return el;
};

/**
 * A gentle entrance (our own motion; nothing when reduced motion is on).
 * @param {Element} el
 */
export function enter(el) {
  if (prefersReduced() || !('animate' in el)) return;
  el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: ease('out') });
}

/**
 * A modal on native <dialog>. Returns { dialog, body, close }. Esc / backdrop / the close
 * button close it; focus returns to whatever had it.
 * @param {string} title
 * @param {{ wide?: boolean, onClose?: () => void }} [o]
 */
export function modal(title, o = {}) {
  const opener = /** @type {HTMLElement | null} */ (document.activeElement);
  const titleId = nextId('dlg');
  const body = h('div', { class: 's-dialog__body' });
  const dialog = h(
    'dialog',
    { class: ['s-dialog', o.wide && 's-dialog--wide'], 'aria-labelledby': titleId },
    h('div', { class: 's-dialog__head' }, h('h2', { id: titleId, text: title }), h('button', { type: 'button', class: 's-dialog__close', 'aria-label': 'Close', on: { click: () => dialog.close() } }, icon('x'))),
    body
  );
  dialog.addEventListener('click', (/** @type {MouseEvent} */ e) => e.target === dialog && dialog.close());
  dialog.addEventListener('close', () => {
    o.onClose?.();
    dialog.remove();
    opener?.focus?.();
  });
  document.body.append(dialog);
  dialog.showModal();
  enter(dialog);
  return { dialog, body, close: () => dialog.close() };
}

/**
 * Ask a yes/no question in our own dialog (never window.confirm).
 * @param {string} title @param {string} text @param {string} yes
 * @returns {Promise<boolean>}
 */
export function confirmDialog(title, text, yes = 'Yes') {
  return new Promise((resolve) => {
    let answer = false;
    const m = modal(title, { onClose: () => resolve(answer) });
    m.body.append(
      h('p', { text }),
      h('div', { class: 's-row s-row--end' }, button('Cancel', { on: () => m.close() }), button(yes, { variant: 'primary', on: () => ((answer = true), m.close()) }))
    );
  });
}

/** Short, friendly date-time. @param {string | number | Date} value */
export function when(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
