// @ts-check
import { html } from '../../lib/html.mjs';
import { stripDraft } from '../../lib/format.mjs';
import { arrowLink } from '../button.mjs';
import { locationCard, familyCard } from '../cards.mjs';

/**
 * 9 · One church. Many homes.: 4 location cards + the Kisima (new tab) and
 * Compassion (website coming soon until confirmed) stand-out cards.
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "locations"
 */
export function homeLocations(ctx, s) {
  const { branches, family } = ctx.data.locations;
  return html`<section class="section home-locations" aria-labelledby="home-locations-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">${s.eyebrow}</p>
          <h2 id="home-locations-title">${s.title}</h2>
          <p class="muted">${stripDraft(s.text)}</p>
        </div>
        ${arrowLink({ label: s.link.label, href: s.link.href })}
      </div>
      <ul class="home-locations__cards" role="list" data-reveal-stagger>
        ${branches.map((b) => html`<li>${locationCard(ctx, b)}</li>`)}
      </ul>
      <ul class="home-locations__family" role="list" data-reveal-stagger>
        ${family.map((f) => html`<li>${familyCard(f)}</li>`)}
      </ul>
    </div>
  </section>`;
}
