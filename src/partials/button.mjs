// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { icon } from './icon.mjs';

/**
 * @typedef {object} ButtonProps
 * @property {string} label
 * @property {string} [href]       renders an <a>; otherwise a <button>
 * @property {'primary' | 'secondary' | 'outline' | 'on-dark' | 'outline-on-dark' | 'ghost'} [variant]
 * @property {'sm' | 'md'} [size]
 * @property {string} [iconName]   trailing icon (default arrow-right for links)
 * @property {boolean} [external]  opens in a new tab with ↗ and a screen-reader note
 * @property {string} [className]
 * @property {Record<string, unknown>} [extra]  extra attributes
 */

/** @param {ButtonProps} props */
export function button({ label, href, variant = 'primary', size = 'md', iconName, external = false, className, extra = {} }) {
  const cls = ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', className];
  const trailing = iconName ?? (external ? 'arrow-up-right' : href ? 'arrow-right' : null);
  const inner = html`<span class="btn__label">${label}</span>${trailing ? icon(trailing, { className: 'btn__icon' }) : ''}${
    external ? html`<span class="sr-only"> (opens in a new tab)</span>` : ''
  }`;

  if (href) {
    return html`<a${attrs({
      class: cls,
      href: url(href),
      target: external ? '_blank' : null,
      rel: external ? 'noopener' : null,
      ...extra,
    })}>${inner}</a>`;
  }
  return html`<button${attrs({ class: cls, type: 'button', ...extra })}>${inner}</button>`;
}

/**
 * A text link with an arrow ("Full calendar →").
 * @param {{ label: string, href: string, external?: boolean, className?: string }} props
 */
export function arrowLink({ label, href, external = false, className }) {
  return html`<a${attrs({
    class: ['arrow-link', className],
    href: url(href),
    target: external ? '_blank' : null,
    rel: external ? 'noopener' : null,
  })}><span>${label}</span>${icon(external ? 'arrow-up-right' : 'arrow-right', { className: 'arrow-link__icon' })}${
    external ? html`<span class="sr-only"> (opens in a new tab)</span>` : ''
  }</a>`;
}

/** @param {string} text @param {{ tone?: 'green' | 'on-dark' | 'muted', className?: string }} [opts] */
export function eyebrow(text, { tone = 'green', className } = {}) {
  return html`<p${attrs({ class: ['eyebrow', tone !== 'green' && `eyebrow--${tone}`, className] })}>${text}</p>`;
}
