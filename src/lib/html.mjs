// @ts-check
/**
 * Tiny, safe HTML templating.
 *
 *   html`<p>${userText}</p>`      → userText is escaped
 *   html`<div>${raw(trusted)}</div>` → trusted markup is inserted as-is
 *   html`<a${attrs({ href, target: external && '_blank' })}>`
 *
 * Interpolation rules: SafeHtml is inserted verbatim, arrays are flattened,
 * null / undefined / false / true render nothing, everything else is escaped.
 */

/** Markup that is already safe to insert. */
export class SafeHtml {
  /** @param {string} value */
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

/** @type {Record<string, string>} */
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Escape a value for use in HTML text or a quoted attribute.
 * @param {unknown} value
 */
export function escape(value) {
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/**
 * Mark a string as trusted markup. Only use for markup we generated ourselves.
 * @param {unknown} value
 */
export function raw(value) {
  return new SafeHtml(value == null ? '' : String(value));
}

/**
 * @param {unknown} value
 * @returns {string}
 */
function renderValue(value) {
  if (value == null || value === false || value === true) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(renderValue).join('');
  return escape(value);
}

/**
 * The escaping template tag.
 * @param {TemplateStringsArray} strings
 * @param {...unknown} values
 */
export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += renderValue(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

/**
 * Build an attribute string (with a leading space).
 *  - `true` → bare attribute, `false` / null / undefined → omitted
 *  - arrays (e.g. class lists) → falsy items dropped, joined with spaces
 * @param {Record<string, unknown>} obj
 */
export function attrs(obj) {
  let out = '';
  for (const [name, value] of Object.entries(obj)) {
    if (value == null || value === false) continue;
    if (value === true) {
      out += ` ${name}`;
      continue;
    }
    const v = Array.isArray(value) ? value.filter(Boolean).join(' ') : String(value);
    if (Array.isArray(value) && v === '') continue;
    out += ` ${name}="${escape(v)}"`;
  }
  return new SafeHtml(out);
}

/**
 * Join class names, dropping falsy ones.
 * @param {...unknown} names
 */
export function cx(...names) {
  return names.flat().filter(Boolean).join(' ');
}
