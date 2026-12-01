// @ts-check
/*
 * Privacy & data protection (/privacy/): CONTENT §3 "Privacy" + docs/PRIVACY.md, in
 * plain words. It describes what this website actually does (points: privacy.json),
 * with the cookie details on /cookies/. Update both when Part C connects the newsletter,
 * ChurchTrac feeds or any analytics.
 */
import { html } from '../lib/html.mjs';
import { formatDate, isKnown } from '../lib/format.mjs';
import { url } from '../lib/url.mjs';
import { icon } from '../partials/icon.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { resourceCard } from '../partials/cards.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.privacy;
  return { title: m.title, description: m.description, modules: ['read-out'] };
}


/** @param {BuildContext} ctx */
export function render(ctx) {
  const { hero, updated, contact, policyResource, points } = ctx.data.privacy;
  const policy = ctx.data.resources.resources.find((r) => r.id === policyResource);
  return html`${pageHero({
      eyebrow: hero.eyebrow,
      title: hero.title,
      lead: hero.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Privacy & data protection' }],
    })}
    <section class="section privacy-points" aria-labelledby="short-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">In short</p>
          <h2 id="short-title">What this website does with your data</h2>
        </div>
        <ul class="privacy-grid" role="list" data-reveal-stagger>
          ${points.map(
            (/** @type {{ icon: string, title: string, text: string }} */ p) => html`<li class="privacy-point">
              <span class="privacy-point__icon" aria-hidden="true">${icon(p.icon)}</span>
              <h3 class="privacy-point__title">${p.title}</h3>
              <p>${p.text}</p>
            </li>`
          )}
        </ul>
      </div>
    </section>
    <section class="section section--mist privacy-rights" aria-labelledby="rights-title">
      <div class="container split split--feature">
        <div class="stack" data-reveal>
          <p class="eyebrow">Kenya Data Protection Act 2019</p>
          <h2 id="rights-title">Your rights</h2>
        </div>
        <div class="stack" data-reveal style="--i: 1">
          <p>Under the Kenya Data Protection Act 2019, you have the right to know what personal data we hold about you, to ask for a copy, to have it corrected or deleted, and to object to how it is used.</p>
          <p>${isKnown(contact) ? html`To make a request, contact ${contact}.` : 'To make a request, speak to any of our pastors or our church office. A direct contact for data requests will be added here soon.'}</p>
          <p>More about cookies and your choices: our <a href="${url('/cookies/')}">cookie policy</a>.</p>
          ${policy ? resourceCard(policy) : ''}
          <p class="muted">Last updated <time datetime="${updated}">${formatDate(updated)}</time>.</p>
        </div>
      </div>
    </section>`;
}
