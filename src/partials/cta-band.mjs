// @ts-check
import { html } from '../lib/html.mjs';
import { button } from './button.mjs';
import { readOut } from './word-reveal.mjs';
import { scriptLine } from './script-line.mjs';

/**
 * The big closing CTA (deep, pill-shaped): "Your next step starts with hello." + Get Connected.
 * @param {{ title: string, label: string, href: string, script?: string, text?: string, id?: string }} props
 */
export function ctaBand({ title, label, href, script, text, id = 'cta-title' }) {
  return html`<section class="cta-band" aria-labelledby="${id}">
    <div class="container">
      <div class="cta-band__card">
        <div class="cta-band__orbit" aria-hidden="true"></div>
        ${script ? scriptLine(script, { className: 'cta-band__script' }) : ''}
        ${readOut('h2', title, { id, className: 'cta-band__title' })}
        ${text ? html`<p class="cta-band__text">${text}</p>` : ''}
        ${button({ label, href, variant: 'primary' })}
      </div>
    </div>
  </section>`;
}
