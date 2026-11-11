// @ts-check
/*
 * Our People (/about/our-people/): Lead Pastors · the Pastorate · Elders.
 * PRIVACY.md §4: only people with `approved: true` render (photo + bio). Until then
 * each group shows a short "coming soon" line; the lead pastors are named in a sentence
 * (their names are already public across the site) but get no card, photo or bio.
 * Pastorate cards with a bio open it in a <dialog> ("dialog" module); without JS the
 * bio shows inline instead.
 */
import { html } from '../../lib/html.mjs';
import { isKnown, listJoin, stripDraft } from '../../lib/format.mjs';
import { icon } from '../../partials/icon.mjs';
import { button } from '../../partials/button.mjs';
import { img } from '../../partials/figure.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { personCard } from '../../partials/cards.mjs';
import { modal } from '../../partials/dialog.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../../lib/types.mjs').Person} Person */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.people;
  return { title: m.title, description: m.description, modules: ['read-out', 'dialog'] };
}

/** @param {string} text */
const pending = (text) => html`<p class="branch-pending">${icon('users')} ${text}</p>`;

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { page, leadPastors, pastorate, elders } = ctx.data.people;
  const leads = leadPastors.filter((p) => p.approved);
  const team = pastorate.filter((p) => p.approved);
  const council = elders.filter((p) => p.approved);

  return html`${pageHero({
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'About', href: '/about/' }, { label: 'Our people' }],
    })}

    <section class="section people-leads" aria-labelledby="leads-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Leading our church family</p>
          <h2 id="leads-title">${page.leadTitle}</h2>
          <p>Imara Springs Life Chapel is led by ${listJoin(ctx.site.leadPastors)}.</p>
        </div>
        ${leads.length ? html`<div class="lead-features">${leads.map((p) => leadFeature(ctx, p))}</div>` : pending(page.leadPending)}
      </div>
    </section>

    <section class="section section--mist people-pastorate" aria-labelledby="pastorate-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Our pastors</p>
          <h2 id="pastorate-title">${page.pastorateTitle}</h2>
        </div>
        ${team.length
          ? html`<ul class="people-grid" role="list" data-reveal-stagger>${team.map((p) => html`<li>${pastorCard(ctx, p)}</li>`)}</ul>`
          : pending(page.pastoratePending)}
      </div>
    </section>

    <section class="section people-elders" aria-labelledby="elders-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Serving alongside our pastors</p>
          <h2 id="elders-title">${page.eldersTitle}</h2>
        </div>
        ${council.length
          ? html`<ul class="people-grid people-grid--simple" role="list" data-reveal-stagger>${council.map((p) => html`<li>${personCard(ctx, p)}</li>`)}</ul>`
          : pending(page.eldersPending)}
      </div>
    </section>`;
}

/** A large lead-pastor feature: circle photo, name, spouse, detailed bio. @param {BuildContext} ctx @param {Person} p */
function leadFeature(ctx, p) {
  return html`<article class="lead-feature" data-reveal>
    <div class="lead-feature__photo">${img(ctx, p.photo ?? 'person', { alt: p.photo ? p.name : '', decorative: !p.photo })}</div>
    <div class="lead-feature__text stack">
      <p class="chip chip--role">${p.role}</p>
      <h3 class="lead-feature__name">${p.name}</h3>
      ${isKnown(p.spouse) ? html`<p class="lead-feature__spouse">with ${p.spouse}</p>` : ''}
      ${isKnown(p.bio) ? html`<p>${stripDraft(p.bio ?? '')}</p>` : ''}
    </div>
  </article>`;
}

/** A pastorate card; "Read bio" opens a dialog when a detailed bio exists. @param {BuildContext} ctx @param {Person} p */
function pastorCard(ctx, p) {
  const bio = isKnown(p.bio) ? stripDraft(p.bio ?? '') : '';
  if (!bio) return personCard(ctx, p);
  const id = `bio-${p.id}`;
  return html`<div class="pastor-card">
    ${personCard(ctx, p)}
    <p class="pastor-card__bio" data-dialog-fallback="${id}">${bio}</p>
    ${button({ label: 'Read bio', variant: 'outline', size: 'sm', iconName: 'book-open', className: 'pastor-card__more', extra: { 'data-dialog-open': id, hidden: true, 'aria-label': `Read ${p.name}'s bio` } })}
    ${modal({
      id,
      title: p.name,
      body: html`${p.executive || isKnown(p.role) ? html`<p class="chip chip--role">${p.executive ? 'Executive Pastor' : p.role}</p>` : ''}
        ${isKnown(p.spouse) ? html`<p><strong>with ${p.spouse}</strong></p>` : ''}
        <p>${bio}</p>`,
    })}
  </div>`;
}
