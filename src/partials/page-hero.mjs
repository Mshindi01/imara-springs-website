// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { readOut } from './word-reveal.mjs';
import { breadcrumbs } from './ui.mjs';

/** @typedef {import('./button.mjs').ButtonProps} ButtonProps */

/**
 * The inner-page hero: a deep gradient (no photo, so it paints instantly) with a
 * slowly drifting dashed orbit, breadcrumbs, eyebrow, a read-out h1, a lead line,
 * optional key facts and buttons. Needs the "read-out" module.
 *
 * @param {{ eyebrow?: string, title: string, lead?: string, crumbs?: { label: string, href?: string }[],
 *           facts?: { icon: string, label: string, value: unknown }[], buttons?: ButtonProps[],
 *           id?: string, className?: string }} props
 *   facts: label is for screen readers (the icon stands in for it visually)
 */
export function pageHero({ eyebrow, title, lead, crumbs, facts = [], buttons = [], id = 'page-title', className }) {
  return html`<section${attrs({ class: ['page-hero', className], 'aria-labelledby': id })}>
    <div class="page-hero__orbit" aria-hidden="true"><span></span><span></span></div>
    <div class="container page-hero__inner">
      ${crumbs?.length ? breadcrumbs(crumbs) : ''}
      ${eyebrow ? html`<p class="eyebrow eyebrow--on-dark">${stripDraft(eyebrow)}</p>` : ''}
      ${readOut('h1', stripDraft(title), { id, className: 'page-hero__title' })}
      ${lead ? html`<p class="page-hero__lead">${stripDraft(lead)}</p>` : ''}
      ${facts.length
        ? html`<dl class="page-hero__facts">
            ${facts.map(
              (f) => html`<div>
                <dt><span class="page-hero__fact-icon" aria-hidden="true">${icon(f.icon)}</span><span class="sr-only">${f.label}</span></dt>
                <dd>${f.value}</dd>
              </div>`
            )}
          </dl>`
        : ''}
      ${buttons.length ? html`<div class="page-hero__buttons">${buttons.map((b) => button(b))}</div>` : ''}
    </div>
  </section>`;
}
