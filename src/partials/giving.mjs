// @ts-check
/**
 * Contact and giving details from the church's printed pamphlet (give.json "mpesa",
 * "cheque"; locations.json branches[].phone / give.paybill and "contacts").
 *  - paybill(): the M-Pesa business number, big, with a Copy button (ui/copy.js; the
 *    button stays hidden without JS, the number is plain text)
 *  - mpesaSteps(): how to give by M-Pesa, step by step
 *  - phoneLink(): a tel: link (no link for a number that isn't 10 digits)
 *  - contactList(): every location, Kisima and CYDC
 * Shown as text only: no payment providers or processing on the site.
 */
import { html } from '../lib/html.mjs';
import { phone } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { url } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * @param {string} number
 * @param {{ label?: string, name?: string, onDark?: boolean }} [opts]
 */
export function paybill(number, { label = 'M-Pesa Paybill', name, onDark = false } = {}) {
  return html`<div class="paybill${onDark ? ' paybill--on-dark' : ''}">
    <span class="paybill__label">${icon('smartphone')} ${label}</span>
    <span class="paybill__row">
      <span class="paybill__number" data-copy-value="${number}">${number}</span>
      <button type="button" class="paybill__copy" data-copy="${number}" hidden>
        ${icon('copy')}<span class="paybill__copy-text">Copy</span><span class="sr-only"> the paybill number${name ? ` for ${name}` : ''}</span>
      </button>
    </span>
  </div>`;
}

/** @param {BuildContext} ctx @param {string} number */
export function mpesaSteps(ctx, number) {
  const m = ctx.data.give.mpesa;
  return html`<ol class="mpesa-steps">
    ${m.steps.map((/** @type {string} */ s) => {
      const [before, after] = s.split('{paybill}');
      return html`<li>${before}${after !== undefined ? html`<strong>${number}</strong>${after}` : ''}</li>`;
    })}
  </ol>`;
}

/** @param {string} value @param {{ className?: string }} [opts] */
export function phoneLink(value, { className = 'phone-link' } = {}) {
  const p = phone(value);
  return p.tel
    ? html`<a class="${className}" href="${p.tel}">${icon('phone')}${p.display}</a>`
    : html`<span class="${className}">${icon('phone')}${p.display}</span>`;
}

/**
 * "Talk to us": the locations (branch names link to their pages) and the family.
 * @param {BuildContext} ctx
 */
export function contactList(ctx) {
  const { branches, contacts } = ctx.data.locations;
  const rows = branches.filter((b) => b.phone).map((b) => ({ name: b.name, href: `/locations/${b.slug}/`, area: b.area, phone: b.phone ?? '' }));
  const row = (/** @type {{ name: string, href: string, area?: string, phone: string }} */ r) => html`<li class="contact-row">
    <span class="contact-row__name">${r.href ? html`<a href="${url(r.href)}">${r.name}</a>` : r.name}</span>
    ${phoneLink(r.phone)}
  </li>`;
  return html`<div class="contact-lists">
    <ul class="contact-list" role="list">${rows.map(row)}</ul>
    <ul class="contact-list contact-list--family" role="list">
      ${contacts.family.map((/** @type {any} */ f) => row({ name: f.name, href: '', phone: f.phone }))}
    </ul>
  </div>`;
}
