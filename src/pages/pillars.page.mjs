// @ts-check
/*
 * Our Pillars (/pillars/): CONTENT §3 "Our Pillars". "The circle of pillars":
 *   1. the title above: "Our Pillars and what they mean to us" + a lead;
 *   2. one section: the circle on the left (sticky on wide screens) and, on the right,
 *      the ACTIVE pillar's expanded panel (ui/pillar-details.js follows the circle's
 *      `pillarchange`): what it means, the verse, action buttons, ways to take a step;
 *   3. the "Ready for your next step?" band.
 * Deep links /pillars/#connect … select a pillar. Without JS: the circle shows
 * Connect and every pillar's panel is stacked beside it.
 */
import { html } from '../lib/html.mjs';
import { stripDraft } from '../lib/format.mjs';
import { readOut } from '../partials/word-reveal.mjs';
import { pillarCircle } from '../partials/pillar-circle.mjs';
import { pillarDetails, pillarCta } from '../partials/pillar-detail.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { page } = ctx.data.pillars;
  return {
    title: page.meta.title,
    description: page.meta.description,
    bodyClass: 'page-anchored', // #connect …: see layout.css
    modules: ['read-out', 'pillar-circle', 'pillar-details', 'drift'],
  };
}

/**
 * Decorative dashed circles with small dots at the page edges (motion/drift.js).
 * @param {string} where  modifier class
 * @param {number} depth  parallax factor
 */
function driftCircle(where, depth) {
  return html`<div class="drift-circle drift-circle--${where}" data-drift="${depth}" aria-hidden="true">
    <svg viewBox="0 0 200 200" focusable="false"><circle cx="100" cy="100" r="99" pathLength="100"/></svg>
    <span class="drift-circle__dot drift-circle__dot--1"></span>
    <span class="drift-circle__dot drift-circle__dot--2"></span>
  </div>`;
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { intro, page } = ctx.data.pillars;
  return html`<section class="section section--clip pillars-top" aria-labelledby="pillars-title">
      ${driftCircle('tl', 0.06)}
      ${driftCircle('br', -0.05)}
      <div class="container">
        <header class="pillars-top__head stack">
          <p class="eyebrow">${page.eyebrow}</p>
          ${readOut('h1', intro.title, { id: 'pillars-title', className: 'pillars-top__title' })}
          <p class="pillars-top__lead">${stripDraft(intro.lead)}</p>
        </header>
        <div class="pillars-top__grid">
          <div class="pillars-top__circle">
            ${pillarCircle(ctx, { variant: 'page', id: 'pillars-circle', deco: false })}
            <p class="pillars-top__note">${page.note}</p>
          </div>
          ${pillarDetails(ctx)}
        </div>
        <div class="pillars-top__cta">${pillarCta(page)}</div>
      </div>
    </section>`;
}
