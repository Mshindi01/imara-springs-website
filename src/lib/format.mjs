// @ts-check
/**
 * Formatting helpers shared by pages, partials and templates.
 * Dates and times are shown in Kenyan English, Nairobi time.
 */

const LOCALE = 'en-KE';
const TIME_ZONE = 'Africa/Nairobi';

/**
 * Unknown facts are stored as "[CONFIRM]" or "[CONFIRM: what we need]".
 * Templates use this to show a clearly-labelled placeholder (or hide a link).
 * @param {unknown} value
 */
export function isPlaceholder(value) {
  return typeof value === 'string' && /^\[(CONFIRM|Draft)\b/i.test(value.trim());
}

/**
 * True when a value is real, usable content (not empty, not a placeholder).
 * @param {unknown} value
 */
export function isKnown(value) {
  if (value == null) return false;
  if (typeof value === 'string') return value.trim() !== '' && !isPlaceholder(value);
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * Strip a leading "[Draft] " marker from copy that is approved for display as a draft.
 * @param {string} value
 */
export function stripDraft(value) {
  return String(value ?? '').replace(/^\s*\[Draft\]\s*/i, '');
}

/**
 * @param {string | Date} value ISO date (YYYY-MM-DD) or Date
 * @param {Intl.DateTimeFormatOptions} [options]
 */
export function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  const date = typeof value === 'string' ? new Date(value.length === 10 ? `${value}T12:00:00+03:00` : value) : value;
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, ...options }).format(date);
}

/**
 * The machine-readable form for <time datetime="…">.
 * @param {string | Date} value
 */
export function isoDate(value) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toISOString();
}

/**
 * "Fervent · Faithful · Fearless" style lists.
 * @param {string[]} items
 * @param {string} [separator]
 */
export function joinDots(items, separator = ' · ') {
  return items.filter(Boolean).join(separator);
}

/**
 * "A, B and C"
 * @param {string[]} items
 */
export function listJoin(items) {
  const list = items.filter(Boolean);
  if (list.length < 2) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

/**
 * URL-safe slug.
 * @param {string} value
 */
export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The current year in Nairobi (footer ©). */
export function currentYear() {
  return Number(new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, year: 'numeric' }).format(new Date()));
}

/**
 * "10:00 am" in Nairobi time.
 * @param {string | Date} value ISO date-time
 */
export function formatTime(value) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit', hour12: true })
    .format(date)
    .replace(/\s?([ap])\.?m\.?/i, (_, x) => ` ${x.toLowerCase()}m`);
}

/**
 * "January 2027" and a sortable key "2027-01" for grouping.
 * @param {string | Date} value
 */
export function monthOf(value) {
  const date = typeof value === 'string' ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit' }).format(date);
  return { key: parts.slice(0, 7), label: formatDate(date, { month: 'long', year: 'numeric' }) };
}

/**
 * Kenyan phone numbers: "0724270769" → display "0724 270 769" and a tel: link
 * "tel:+254724270769". A number that isn't 10 digits (e.g. a misprint) gets no link.
 * @param {string} value
 * @returns {{ display: string, tel: string | null }}
 */
export function phone(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (/^0\d{9}$/.test(digits)) {
    return { display: `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`, tel: `tel:+254${digits.slice(1)}` };
  }
  return { display: String(value ?? ''), tel: null };
}
