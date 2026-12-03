// @ts-check
import { html } from '../../lib/html.mjs';
import { stripDraft } from '../../lib/format.mjs';
import { button } from '../button.mjs';
import { pillarCircle, pillarWords } from '../pillar-circle.mjs';

/**
 * 4 · Pillars: the home-size circle + the pillars as the pamphlet lists them (strong
 * blue words with their subtitles) + Take your next step → /pillars/.
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "pillars"
 */
export function homePillars(ctx, s) {
  return html`<section class="section section--mist section--clip home-pillars" aria-labelledby="home-pillars-title">
    <div class="container home-pillars__grid">
      <div class="home-pillars__circle">${pillarCircle(ctx, { variant: 'home', id: 'home-pillars-circle' })}</div>
      <div class="stack home-pillars__text" data-reveal>
        <p class="eyebrow">${s.eyebrow}</p>
        <h2 id="home-pillars-title">${s.title}</h2>
        <p class="home-pillars__lead">${stripDraft(s.text)}</p>
        ${pillarWords(ctx, { className: 'pillar-words--home' })}
        <p class="home-pillars__action">${button({ label: s.button.label, href: s.button.href, variant: 'secondary' })}</p>
      </div>
    </div>
  </section>`;
}
