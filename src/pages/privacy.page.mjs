// @ts-check
/*
 * Privacy & data protection (/privacy/): CONTENT §3 "Privacy" + docs/PRIVACY.md, in
 * plain words. It describes what this Part A website actually does. Update it when
 * Part C connects the newsletter, ChurchTrac feeds or any analytics.
 */
import { html } from '../lib/html.mjs';
import { formatDate, isKnown } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { resourceCard } from '../partials/cards.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.privacy;
  return { title: m.title, description: m.description, modules: ['read-out'] };
}

const POINTS = [
  { icon: 'check', title: 'We collect nothing', text: 'This website does not collect, store or sell any personal information about you.' },
  { icon: 'sparkles', title: 'No cookies, no tracking', text: 'There are no cookies, analytics or advertising trackers on this site, so there is no cookie banner.' },
  { icon: 'play', title: 'Videos and maps load only when you tap', text: 'YouTube videos and Google Maps stay switched off until you press play or "Show map". Only then do they load, and those services may set their own cookies.' },
  { icon: 'mail', title: 'Our forms are not switched on yet', text: 'The newsletter and welcome-email forms do not send or save anything yet. We will update this page before they do.' },
  { icon: 'link', title: 'The connect card is ChurchTrac’s', text: 'Our connect card is a ChurchTrac form that opens in a new tab. What you enter there goes to our church through ChurchTrac, not through this website.' },
  { icon: 'users', title: 'Photos with permission', text: 'We only share photos of people with their permission. Children appear only with a parent’s consent and are never named.' },
];

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { hero, updated, contact, policyResource } = ctx.data.privacy;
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
          ${POINTS.map(
            (p) => html`<li class="privacy-point">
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
          ${policy ? resourceCard(policy) : ''}
          <p class="muted">Last updated <time datetime="${updated}">${formatDate(updated)}</time>.</p>
        </div>
      </div>
    </section>`;
}
