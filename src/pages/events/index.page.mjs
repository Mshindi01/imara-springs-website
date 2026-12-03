// @ts-check
/*
 * Events (/events/): CONTENT §3 "Events". Featured event(s) first, then the upcoming
 * list grouped by month, with filter chips (All · each branch · Ministries).
 * Without JS the chips stay hidden and every event shows. Church-wide events show
 * under every branch. Sample data in Part A (ChurchTrac in Part C), labelled "Sample".
 */
import { html } from '../../lib/html.mjs';
import { monthOf } from '../../lib/format.mjs';
import { upcomingEvents, groupByMonth } from '../../lib/data.mjs';
import { icon } from '../../partials/icon.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { chips } from '../../partials/ui.mjs';
import { eventCard } from '../../partials/cards.mjs';
import { sampleLabels } from '../../lib/samples.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} _ctx */
export function meta(_ctx) {
  return {
    title: 'Events',
    description: 'What’s coming up across Imara Springs Life Chapel: church-wide events, branch events and ministry gatherings, with dates you can add to your calendar.',
    modules: ['read-out', 'chips', 'dialog', 'facade'],
  };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const all = upcomingEvents(ctx.data.events.events);
  const featured = all.filter((e) => e.featured);
  const rest = all.filter((e) => !e.featured);
  const months = groupByMonth(rest, (e) => e.start, monthOf);
  const sample = ctx.data.events.events.some((e) => e.sample);

  return html`${pageHero({
      eyebrow: 'Events',
      title: 'What’s coming up',
      lead: 'Church-wide gatherings, branch events and ministry get-togethers.',
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Events' }],
    })}
    ${sample && sampleLabels()
      ? html`<p class="container sample-note">${icon('info')} These are sample events showing how the calendar will look. Real events will come from ChurchTrac.</p>`
      : ''}

    ${featured.length
      ? html`<section class="section events-featured" aria-labelledby="featured-events-title">
          <div class="container">
            <h2 class="sr-only" id="featured-events-title">Featured</h2>
            <ul class="events-featured__list" role="list" data-reveal-stagger>
              ${featured.map((e) => html`<li>${eventCard(ctx, e, { featured: true, idPrefix: 'evf' })}</li>`)}
            </ul>
          </div>
        </section>`
      : ''}

    <section class="section events-list" aria-labelledby="upcoming-title">
      <div class="container">
        <div class="section-bar">
          <h2 id="upcoming-title">Upcoming</h2>
          ${chips({
            label: 'Show events for',
            key: 'show',
            target: '#events-months',
            items: [
              { value: 'all', label: 'All' },
              ...ctx.data.locations.branches.map((b) => ({ value: b.slug, label: b.name })),
              { value: 'ministry', label: 'Ministries' },
            ],
          })}
        </div>
        ${months.length
          ? html`<div class="month-list" id="events-months">
              ${months.map(
                (g) => html`<section class="month" aria-labelledby="month-${g.key}">
                  <h3 class="month__title" id="month-${g.key}">${g.label}</h3>
                  <ul class="month__items" role="list">${g.items.map((e) => html`<li>${eventCard(ctx, e, { headingTag: 'h4', filter: true, idPrefix: 'ev' })}</li>`)}</ul>
                </section>`
              )}
            </div>`
          : html`<p class="branch-pending">${icon('calendar')} Nothing is scheduled right now. Check back soon.</p>`}
      </div>
    </section>`;
}
