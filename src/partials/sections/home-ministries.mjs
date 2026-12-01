// @ts-check
import { html } from '../../lib/html.mjs';
import { stripDraft, slugify } from '../../lib/format.mjs';
import { arrowLink } from '../button.mjs';
import { ministryCard } from '../cards.mjs';
import { carousel } from '../carousel.mjs';
import { serveCta } from '../serve-cta.mjs';

/**
 * 8 · Our ministries: our carousel, from ministries.json. Until the list is
 * confirmed, the suggested names show with "Details coming soon" and a
 * "to be confirmed" tag (nothing invented).
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "ministries"
 */
export function homeMinistries(ctx, s) {
  const { ministries, suggestedList } = /** @type {any} */ (ctx.data.ministries);
  const items = ministries.length
    ? ministries
    : suggestedList.map((/** @type {string} */ name) => ({ name, slug: slugify(name), summary: 'Details coming soon.', note: 'To be confirmed' }));

  return html`<section class="section section--mist home-ministries" aria-labelledby="home-ministries-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">${s.eyebrow}</p>
          <h2 id="home-ministries-title">${s.title}</h2>
          <p class="muted">${stripDraft(s.text)}</p>
        </div>
        <div class="section-bar__actions">
          ${serveCta(ctx, { id: 'home' })}
          ${arrowLink({ label: s.link.label, href: s.link.href })}
        </div>
      </div>
      ${carousel({
        id: 'home-ministries-carousel',
        label: 'Ministry highlights',
        perView: 3,
        slides: items.map((/** @type {any} */ m) => ministryCard(ctx, m)),
      })}
    </div>
  </section>`;
}
