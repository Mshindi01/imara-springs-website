// @ts-check
import { html } from '../../lib/html.mjs';
import { stripDraft } from '../../lib/format.mjs';
import { media } from '../media.mjs';

/**
 * Numbers speak: a full-width photo or video (media) under a deep veil, a statement,
 * and glass cards with big rolling numbers (motion/count-up.js).
 * Any number of items: 1 = full width, 2 = halves, 3 = thirds (CSS grid auto-fit);
 * the CMS adds, removes and reorders them (Part C).
 * Each number is in the DOM as text, so screen readers and no-JS visitors get it at once.
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "metrics"
 */
export function homeMetrics(ctx, s) {
  const items = /** @type {{ value: number, prefix?: string, suffix?: string, label: string, text?: string }[]} */ (s.items ?? []);
  if (!items.length) return '';
  const number = (/** @type {number} */ n) => new Intl.NumberFormat('en-KE').format(n);
  return html`<section class="home-metrics" aria-labelledby="home-metrics-title">
    ${s.media ? html`<div class="home-metrics__media">${media(ctx, s.media, { decorative: true })}</div>` : ''}
    <div class="container home-metrics__inner">
      <div class="home-metrics__head" data-reveal>
        <p class="home-metrics__eyebrow">${s.eyebrow}</p>
        <h2 class="home-metrics__statement" id="home-metrics-title">${stripDraft(s.statement)}</h2>
      </div>
      <ul class="metrics-grid metrics-grid--${Math.min(items.length, 3)}" role="list" data-reveal-stagger>
        ${items.map(
          (m) => html`<li class="metric-card">
            <p class="metric-card__value" data-count-up>${m.prefix ?? ''}<span class="metric-card__number">${number(m.value)}</span>${m.suffix ?? ''}</p>
            <p class="metric-card__label">${m.label}</p>
            ${m.text ? html`<p class="metric-card__text">${stripDraft(m.text)}</p>` : ''}
          </li>`
        )}
      </ul>
    </div>
  </section>`;
}
