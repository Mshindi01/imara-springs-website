// @ts-check
import { html } from '../../lib/html.mjs';
import { stripDraft } from '../../lib/format.mjs';
import { arrowLink } from '../button.mjs';

import { media } from '../media.mjs';

/**
 * 10 · Stories of changed lives: intro + a 6-tile grid. Placeholders in Part A;
 * real story photos and click-to-load social posts later.
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "stories"
 */
export function homeStories(ctx, s) {
  // Only when there are stories to point to (approved, or kept samples)
  if (!ctx.data.stories.stories.some((x) => x.approved || x.sample)) return html``;
  return html`<section class="section section--mist home-stories" aria-labelledby="home-stories-title">
    <div class="container home-stories__grid">
      <div class="stack home-stories__intro" data-reveal>
        <p class="eyebrow">${s.eyebrow}</p>
        <h2 id="home-stories-title">${s.title}</h2>
        <p class="muted">${stripDraft(s.text)}</p>
        <p>${arrowLink({ label: s.link.label, href: s.link.href })}</p>
      </div>
      <ul class="home-stories__tiles" role="list" aria-label="Story photos (coming soon)" data-reveal-stagger>
        ${s.tiles.map((/** @type {string} */ key) => html`<li class="home-stories__tile">${media(ctx, key, { decorative: true })}</li>`)}
      </ul>
    </div>
  </section>`;
}
