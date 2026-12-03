// @ts-check
/*
 * Our People (/about/our-people/): Lead Pastors beside Founding Pastors (one row) →
 * Elders → Executive Pastors.
 * Each leader is a card with a short word of encouragement; the card opens a modal with
 * their full story ("dialog" module; without JS the story shows inline).
 * Executive pastors lead the locations: each card names its location here, and they also
 * appear on their branch page (templates/location.mjs), from the same people.json records.
 * PRIVACY.md §4: approved people, plus clearly-labelled "Sample" cards (no real photos).
 */
import { html } from '../../lib/html.mjs';
import { listJoin } from '../../lib/format.mjs';
import { visiblePeople } from '../../lib/data.mjs';
import { icon } from '../../partials/icon.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { leaderCard } from '../../partials/cards.mjs';
import { sampleLabels } from '../../lib/samples.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../../lib/types.mjs').Person} Person */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.people;
  return { title: m.title, description: m.description, modules: ['read-out', 'dialog'] };
}

/** @param {string} text */
const pending = (text) => html`<p class="branch-pending">${icon('users')} ${text}</p>`;

/** @param {BuildContext} ctx @param {Person[]} list @param {{ showBranch?: boolean }} [opts] */
const grid = (ctx, list, { showBranch = false } = {}) =>
  html`<ul class="leader-grid" role="list" data-reveal-stagger>${list.map((p) => html`<li>${leaderCard(ctx, p, { showBranch })}</li>`)}</ul>`;

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { page, leadPastors, foundingPastors, elders, executivePastors } = ctx.data.people;
  const leads = visiblePeople(leadPastors);
  const founders = visiblePeople(foundingPastors ?? []);
  const council = visiblePeople(elders);
  // One grid, in location order; each card names its location (no long per-branch scroll).
  const order = ctx.data.locations.branches.map((b) => b.slug);
  const executives = visiblePeople(executivePastors).sort((a, b) => order.indexOf(a.branch ?? '') - order.indexOf(b.branch ?? ''));
  const hasSamples = [...leads, ...founders, ...council, ...executives].some((p) => p.sample);

  return html`${pageHero({
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'About', href: '/about/' }, { label: 'Our people' }],
    })}

    <section class="section people-leads" aria-labelledby="leads-title">
      <div class="container">
        <div class="people-duo">
          <section class="people-duo__group" style="--n: ${Math.max(1, leads.length)}" aria-labelledby="leads-title">
            <div class="section-head" data-reveal>
              <p class="eyebrow">Leading our church family</p>
              <h2 id="leads-title">${page.leadTitle}</h2>
              <p>Imara Springs Life Chapel is led by ${listJoin(ctx.site.leadPastors)}.</p>
            </div>
            ${leads.length ? grid(ctx, leads) : pending(page.leadPending)}
          </section>
          ${founders.length
            ? html`<section class="people-duo__group people-duo__group--founders" style="--n: ${founders.length}" aria-labelledby="founders-title">
                <div class="section-head" data-reveal>
                  <p class="eyebrow">Where it all began</p>
                  <h2 id="founders-title">${page.foundingTitle}</h2>
                  <p>The bishops and pastors who planted the churches that became Imara Springs.</p>
                </div>
                ${grid(ctx, founders)}
              </section>`
            : ''}
        </div>
        ${hasSamples && sampleLabels() ? html`<p class="people-note">${icon('info')} ${page.samplesNote}</p>` : ''}
      </div>
    </section>

    <section class="section section--mist people-elders" aria-labelledby="elders-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Serving alongside our pastors</p>
          <h2 id="elders-title">${page.eldersTitle}</h2>
        </div>
        ${council.length ? grid(ctx, council) : pending(page.eldersPending)}
      </div>
    </section>

    <section class="section people-executive" aria-labelledby="executive-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Our locations</p>
          <h2 id="executive-title">${page.executiveTitle}</h2>
          <p>${page.executiveLead}</p>
        </div>
        ${executives.length ? grid(ctx, executives, { showBranch: true }) : pending(page.executivePending)}
      </div>
    </section>`;
}

