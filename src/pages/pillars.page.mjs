// @ts-check
/*
 * Our Pillars (/pillars/): CONTENT §3 "Our Pillars". The circle is the page's vibe:
 * the page-size circle drives the detail area below (ui/pillar-details.js listens for
 * `pillarchange`). Deep links /pillars/#connect … select a pillar.
 * Without JS: the circle shows Connect, and all four pillars are stacked below.
 */
import { html } from '../lib/html.mjs';
import { stripDraft } from '../lib/format.mjs';
import { readOut } from '../partials/word-reveal.mjs';
import { pillarCircle } from '../partials/pillar-circle.mjs';
import { pillarDetails } from '../partials/pillar-detail.mjs';
import { lightbox } from '../partials/dialog.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { page } = ctx.data.pillars;
  return {
    title: page.meta.title,
    description: page.meta.description,
    bodyClass: 'page-pillars', // deep-linked (#connect …): see pillars.css
    modules: ['read-out', 'write-on', 'pillar-circle', 'pillar-details', 'lightbox', 'drift'],
  };
}

/**
 * Decorative dashed circles with small coloured dots at the page edges.
 * motion/drift.js moves them very slowly (and a little with scroll, ≤ 20px).
 * @param {string} where  modifier class
 * @param {string[]} dots  colour tokens
 * @param {number} depth  parallax factor
 */
function driftCircle(where, dots, depth) {
  return html`<div class="drift-circle drift-circle--${where}" data-drift="${depth}" aria-hidden="true">
    <svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="99" pathLength="100"/></svg>
    ${dots.map((c, i) => html`<span class="drift-circle__dot drift-circle__dot--${i + 1}" style="--dot: var(--${c})"></span>`)}
  </div>`;
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { intro, page } = ctx.data.pillars;
  return html`<section class="section section--clip pillars-top" aria-labelledby="pillars-title">
      ${driftCircle('tl', ['teal', 'accent'], 0.06)}
      ${driftCircle('br', ['sky', 'blue'], -0.05)}
      <div class="container pillars-top__grid">
        <div class="pillars-top__text stack">
          <p class="eyebrow">${page.eyebrow}</p>
          ${readOut('h1', intro.title, { id: 'pillars-title', className: 'pillars-top__title' })}
          <p class="pillars-top__lead">${stripDraft(intro.lead)}</p>
          <p class="pillars-top__note">${page.note}</p>
        </div>
        <div class="pillars-top__circle">${pillarCircle(ctx, { variant: 'page', id: 'pillars-circle', deco: false })}</div>
      </div>
    </section>
    ${driftWrap(pillarDetails(ctx))}
    ${lightbox()}`;
}

/** The detail area gets one more drifting circle at its edge. @param {unknown} inner */
function driftWrap(inner) {
  return html`<div class="pillars-details-wrap">
    ${driftCircle('ml', ['accent', 'sky'], 0.04)}
    ${inner}
  </div>`;
}
