// @ts-check
/*
 * Ministries (/ministries/): CONTENT §3 "Ministries". A carousel of featured
 * ministries, a compact grid of all of them, and the ministry calendar: a reel of
 * this month's ministry events with a full-calendar modal (partials/calendar-reel.mjs).
 * Until the list is confirmed
 * the suggested names show, tagged "To be confirmed" (nothing invented).
 * Every ministry is tagged with its locations (ministries.json "branches": the slugs ticked; none or
 * "all"); the same entry also appears on that branch's page. Location chips filter
 * the ministries and the ministry updates (posts.json; a CMS post type in Part C).
 */
import { html } from '../lib/html.mjs';
import { slugify, stripDraft } from '../lib/format.mjs';
import { upcomingEvents, ministryPlaces } from '../lib/data.mjs';
import { icon } from '../partials/icon.mjs';
import { arrowLink } from '../partials/button.mjs';
import { img } from '../partials/figure.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { carousel } from '../partials/carousel.mjs';
import { postCard } from '../partials/cards.mjs';
import { ministryGrid } from '../partials/ministry-grid.mjs';
import { chips } from '../partials/ui.mjs';
import { serveCta } from '../partials/serve-cta.mjs';
import { calendarReel } from '../partials/calendar-reel.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = /** @type {any} */ (ctx.data.ministries);
  return { title: m.title, description: m.description, modules: ['read-out', 'carousel', 'chips', 'facade', 'dialog', 'calendar-reel', 'ministry-grid'] };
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
  const placesOf = (/** @type {any} */ m) => {
    const at = ministryPlaces(m, ctx.data.locations.branches);
    return at === 'all' ? ['all'] : at;
  };
  const calendar = upcomingEvents(ctx.data.events.events, { type: 'ministry' });

  return html`${pageHero({
      eyebrow: data.page.eyebrow,
      title: data.intro.title,
      lead: data.intro.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Ministries' }],
    })}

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
                  ${m.sample && sampleLabels() ? html`<span class="chip chip--sample">Sample</span>` : m.note ? html`<span class="chip chip--sample">${m.note}</span>` : ''}
                  ${m.slug && !m.note ? placesOf(m).map((slug) => html`<span class="chip chip--place">${icon('map-pin')}${branchName(slug)}</span>`) : ''}
                </p>
                <h3 class="ministry-slide__title">${m.name}</h3>
                <p>${stripDraft(m.summary)}</p>
              </div>
            </article>`
          ),
        })}
      </div>
    </section>

    <section class="ministries-serve" aria-label="Serve with us">
      <div class="container ministries-serve__bar" data-reveal>
        <p class="ministries-serve__text">${icon('hand-heart')} <span>There's a place for you to serve, in every ministry and every branch.</span></p>
        ${serveCta(ctx, { id: 'ministries' })}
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
          ${ministryGrid(ctx, items, { filter: confirmed })}
          ${sampleLabels() && items.some((m) => m.sample) ? html`<p class="people-note">${icon('info')} ${data.page.samplesNote}</p>` : ''}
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
          ? calendarReel(ctx, calendar, { id: 'ministry-calendar', title: data.page.calendarTitle })
          : html`<p class="branch-pending">${icon('calendar')} ${data.page.calendarEmpty}</p>`}
      </div>
    </section>`;
}
