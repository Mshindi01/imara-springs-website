// @ts-check
import { html } from '../../lib/html.mjs';
import { button } from '../button.mjs';
import { hasSermons } from '../../lib/data.mjs';

/**
 * 7 · Missed Sunday? (deep band): one button per branch that has sermons → /locations/<slug>/#sermons.
 * No sermon videos on Home.
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "missed-sunday"
 */
export function homeMissedSunday(ctx, s) {
  return html`<section class="section section--deep home-missed" aria-labelledby="home-missed-title">
    <div class="container split split--feature">
      <div class="stack" data-reveal>
        <p class="eyebrow eyebrow--on-dark">${s.eyebrow}</p>
        <h2 id="home-missed-title">${s.title}</h2>
      </div>
      <div class="stack" data-reveal style="--i: 1">
        <p class="home-missed__text">${s.text}</p>
        <ul class="home-missed__buttons" role="list">
          ${ctx.data.locations.branches.filter(hasSermons).map(
            (b) => html`<li>${button({ label: b.name, href: `/locations/${b.slug}/#sermons`, variant: 'outline-on-dark', iconName: 'play' })}</li>`
          )}
        </ul>
      </div>
    </div>
  </section>`;
}
