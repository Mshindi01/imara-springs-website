// @ts-check
/*
 * Locations hub (/locations/): CONTENT §3 "Locations". The four branch cards (each
 * → its generated page, src/templates/location.mjs) + the Kisima & Compassion cards.
 */
import { html } from '../../lib/html.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { locationCard, familyCard } from '../../partials/cards.mjs';
import { contactList } from '../../partials/giving.mjs';
import { icon } from '../../partials/icon.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { page } = ctx.data.locations;
  return { title: page.meta.title, description: page.meta.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { intro, page, branches, family } = ctx.data.locations;
  return html`${pageHero({
      eyebrow: page.eyebrow,
      title: intro.title,
      lead: intro.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Locations' }],
    })}
    <section class="section locations-hub" aria-labelledby="branches-title">
      <div class="container">
        <h2 class="sr-only" id="branches-title">Our branches</h2>
        <ul class="locations-hub__cards" role="list" data-reveal-stagger>
          ${branches.map(
            (b) => html`<li>${locationCard(ctx, b, { more: page.cardMore.replace('{branch}', b.name) })}</li>`
          )}
        </ul>
      </div>
    </section>
    <section class="section locations-talk" id="talk" aria-labelledby="talk-title">
      <div class="container split">
        <div class="stack" data-reveal>
          <p class="eyebrow">${ctx.data.locations.contacts.eyebrow}</p>
          <h2 id="talk-title">${ctx.data.locations.contacts.title}</h2>
          <p>${ctx.data.locations.contacts.text}</p>
        </div>
        <div data-reveal style="--i: 1">${contactList(ctx)}</div>
      </div>
    </section>
    <section class="section section--mist locations-family" aria-labelledby="family-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow">Part of our family</p>
          <h2 id="family-title">${page.familyTitle}</h2>
        </div>
        <ul class="locations-family__cards" role="list" data-reveal-stagger>
          ${family.map((f) => html`<li>${familyCard(f)}</li>`)}
        </ul>
      </div>
    </section>`;
}
