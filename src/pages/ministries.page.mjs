// @ts-check
/*
 * Ministries (/ministries/): CONTENT §3 "Ministries". A carousel of featured
 * ministries, a compact grid of all of them, and the ministry calendar (the next 8
 * ministry events from events.json, grouped by month). Until the list is confirmed
 * the suggested names show, tagged "To be confirmed" (nothing invented).
 * Every ministry is tagged with its location (ministries.json "branch": a slug or
 * "all"); the same entry also appears on that branch's page. Location chips filter
 * the ministries and the ministry updates (posts.json; a CMS post type in Part C).
 */
import { html } from '../lib/html.mjs';
import { monthOf, slugify, stripDraft } from '../lib/format.mjs';
import { upcomingEvents, groupByMonth } from '../lib/data.mjs';
import { icon } from '../partials/icon.mjs';
import { arrowLink } from '../partials/button.mjs';
import { img } from '../partials/figure.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { carousel } from '../partials/carousel.mjs';
import { eventCard, ministryTile, postCard } from '../partials/cards.mjs';
import { chips } from '../partials/ui.mjs';
import { serveCta } from '../partials/serve-cta.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = /** @type {any} */ (ctx.data.ministries);
  return { title: m.title, description: m.description, modules: ['read-out', 'carousel', 'chips', 'facade', 'dialog'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const data = /** @type {any} */ (ctx.data.ministries);
  const confirmed = data.ministries.length > 0;
  /** @type {any[]} */
  const items = confirmed
    ? data.ministries
    : data.suggestedList.map((/** @type {string} */ name) => ({ name, slug: slugify(name), summary: 'Details coming soon.', note: 'To be confirmed' }));
  const featured = items.filter((m) => m.featured).length ? items.filter((m) => m.featured) : items.slice(0, 4);
  const posts = [...ctx.data.posts.posts].sort((a, b) => b.date.localeCompare(a.date));
  const branchName = (/** @type {string} */ slug) => ctx.data.locations.branches.find((b) => b.slug === slug)?.name ?? 'All locations';
  const calendar = groupByMonth(upcomingEvents(ctx.data.events.events, { type: 'ministry', limit: 8 }), (e) => e.start, monthOf);

  return html`${pageHero({
      eyebrow: data.page.eyebrow,
      title: data.intro.title,
      lead: data.intro.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Ministries' }],
    })}

    <section class="ministries-serve" aria-label="Serve with us">
      <div class="container ministries-serve__bar" data-reveal>
        <p class="ministries-serve__text">${icon('hand-heart')} <span>There's a place for you to serve, in every ministry and every branch.</span></p>
        ${serveCta(ctx, { id: 'ministries' })}
      </div>
    </section>

    <section class="section ministries-featured" aria-labelledby="featured-title">
      <div class="container">
        <h2 class="sr-only" id="featured-title">Featured ministries</h2>
        ${carousel({
          id: 'ministries-carousel',
          label: 'Ministry highlights',
          slides: featured.map(
            (m) => html`<article class="ministry-slide">
              <div class="ministry-slide__media">${img(ctx, m.image ?? 'ministry', { decorative: true })}</div>
              <div class="ministry-slide__text stack">
                <p class="ministry-slide__chips">
                  ${m.sample ? html`<span class="chip chip--sample">Sample</span>` : m.note ? html`<span class="chip chip--sample">${m.note}</span>` : ''}
                  ${m.branch ? html`<span class="chip chip--place">${icon('map-pin')}${branchName(m.branch)}</span>` : ''}
                </p>
                <h3 class="ministry-slide__title">${m.name}</h3>
                <p>${stripDraft(m.summary)}</p>
              </div>
            </article>`
          ),
        })}
      </div>
    </section>

    <section class="section section--mist ministries-all" aria-labelledby="all-title">
      <div class="container">
        <div class="section-bar" data-reveal>
          <div class="stack">
            <p class="eyebrow">There's a place for you</p>
            <h2 id="all-title">${data.page.allTitle}</h2>
          </div>
          ${confirmed
            ? chips({
                label: data.page.filterLabel,
                key: 'branch',
                target: '#ministries-filtered',
                items: [{ value: 'all', label: 'All locations' }, ...ctx.data.locations.branches.map((b) => ({ value: b.slug, label: b.name }))],
              })
            : ''}
        </div>
        <div id="ministries-filtered" class="ministries-filtered">
          <ul class="ministry-grid" role="list" data-reveal-stagger>
            ${items.map((m) => ministryTile(ctx, m, { filter: confirmed }))}
          </ul>
          ${items.some((m) => m.sample) ? html`<p class="people-note">${icon('info')} ${data.page.samplesNote}</p>` : ''}
          ${posts.length
            ? html`<div class="ministry-updates">
                <div class="stack">
                  <p class="eyebrow">From our ministries</p>
                  <h3 class="ministry-updates__title">Latest updates</h3>
                </div>
                <ul class="post-grid" role="list">${posts.map((p) => postCard(ctx, p, { headingTag: 'h4', filter: confirmed }))}</ul>
              </div>`
            : ''}
        </div>
      </div>
    </section>

    <section class="section ministries-calendar" aria-labelledby="calendar-title">
      <div class="container">
        <div class="section-bar" data-reveal>
          <div class="stack">
            <p class="eyebrow">What's coming up</p>
            <h2 id="calendar-title">${data.page.calendarTitle}</h2>
          </div>
          ${arrowLink({ label: 'All events', href: '/events/' })}
        </div>
        ${calendar.length
          ? html`<div class="month-list">
              ${calendar.map(
                (g) => html`<section class="month" aria-labelledby="cal-${g.key}">
                  <h3 class="month__title" id="cal-${g.key}">${g.label}</h3>
                  <ul class="month__items" role="list">${g.items.map((e) => html`<li>${eventCard(ctx, e, { headingTag: 'h4' })}</li>`)}</ul>
                </section>`
              )}
            </div>`
          : html`<p class="branch-pending">${icon('calendar')} ${data.page.calendarEmpty}</p>`}
      </div>
    </section>`;
}
