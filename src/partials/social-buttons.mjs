// @ts-check
/**
 * A location's social accounts as big buttons that share the row: 1 = full width,
 * 2 = halves, 3 = thirds (stories.css). Used on Stories & Socials and on each branch page.
 * There are no church-wide accounts: every location has its own (some none).
 * Samples (layout previews) don't link anywhere.
 */
import { html } from '../lib/html.mjs';
import { isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {{ platform: string, url?: string, label?: string, handle?: string, sample?: boolean }} Account */

const PLATFORM = /** @type {Record<string, string>} */ ({ youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook' });

/** The accounts worth showing: real links, or labelled samples. @param {Account[] | undefined} list */
export const socialAccounts = (list) => (list ?? []).filter((a) => isKnown(a.url) || (a.sample && sampleLabels()));

/** @param {Account} a */
function socialButton(a) {
  const name = a.label ?? PLATFORM[a.platform] ?? a.platform;
  const inner = html`<span class="social-button__icon" aria-hidden="true">${icon(a.platform)}</span>
    <span class="social-button__text">
      <span class="social-button__name">${name}</span>
      <span class="social-button__handle">${a.sample && sampleLabels() ? 'Sample' : a.handle ?? 'Follow us'}</span>
    </span>`;
  return html`<li>${
    a.sample || !isKnown(a.url)
      ? html`<span class="social-button social-button--${a.platform} is-sample">${inner}</span>`
      : html`<a class="social-button social-button--${a.platform}" href="${a.url}" target="_blank" rel="noopener">${inner}${icon('arrow-up-right', { className: 'social-button__go' })}<span class="sr-only"> (opens in a new tab)</span></a>`
  }</li>`;
}

/** @param {Account[]} accounts (already filtered with socialAccounts) */
export function socialButtons(accounts) {
  return html`<ul class="social-buttons social-buttons--${Math.min(accounts.length, 4)}" role="list">
    ${accounts.map(socialButton)}
  </ul>`;
}
