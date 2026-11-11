// @ts-check
import { html } from '../../lib/html.mjs';
import { isKnown, stripDraft } from '../../lib/format.mjs';
import { icon } from '../icon.mjs';
import { chips } from '../ui.mjs';
import { arrowLink } from '../button.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../../lib/types.mjs').Branch} Branch */

/**
 * 3 · Join us this Sunday: branch chips crossfade between the times cards.
 * Without JS all four cards show, one under another.
 * @param {BuildContext} ctx
 * @param {any} s  home.json section "sunday"
 */
export function homeSunday(ctx, s) {
  const branches = ctx.data.locations.branches;
  return html`<section class="section home-sunday" aria-labelledby="home-sunday-title">
    <div class="container split home-sunday__grid">
      <div class="stack" data-reveal>
        <p class="eyebrow">${s.eyebrow}</p>
        <h2 id="home-sunday-title">${s.title}</h2>
        <p class="muted home-sunday__text">${stripDraft(s.text)}</p>
      </div>
      <div class="home-sunday__panel" data-reveal style="--i: 1">
        ${chips({
          label: 'Choose a branch',
          key: 'branch',
          target: '#home-sunday-cards',
          mode: 'swap',
          items: branches.map((b) => ({ value: b.slug, label: b.name })),
        })}
        <div class="home-sunday__cards" id="home-sunday-cards" data-stack>
          ${branches.map((b) => sundayCard(b, s.linkLabel))}
        </div>
      </div>
    </div>
  </section>`;
}

/** @param {Branch} b @param {string} linkLabel */
function sundayCard(b, linkLabel) {
  const services = b.services.filter((x) => isKnown(x.time));
  return html`<article class="sunday-card" data-filter-item data-branch="${b.slug}">
    <h3 class="sunday-card__name">${b.name}</h3>
    ${isKnown(b.area) ? html`<p class="sunday-card__area">${b.area}</p>` : ''}
    <dl class="sunday-card__facts">
      <div>
        <dt>${icon('clock')}<span class="sr-only">Service times</span></dt>
        <dd>${services.length
          ? services.map((x) => html`<span>${x.day} · ${x.time}${isKnown(x.name) ? ` · ${x.name}` : ''}</span>`)
          : 'Service times coming soon'}</dd>
      </div>
      <div>
        <dt>${icon('map-pin')}<span class="sr-only">Venue</span></dt>
        <dd>${isKnown(b.venue.name)
          ? html`<span>${b.venue.name}</span>${isKnown(b.venue.address) ? html`<span class="muted">${b.venue.address}</span>` : ''}`
          : 'Venue coming soon'}</dd>
      </div>
    </dl>
    <div class="sunday-card__links">
      ${arrowLink({ label: linkLabel, href: `/locations/${b.slug}/` })}
      ${isKnown(b.venue.directionsUrl) ? arrowLink({ label: 'Get directions', href: b.venue.directionsUrl, external: true }) : ''}
    </div>
  </article>`;
}
