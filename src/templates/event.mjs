// @ts-check
/**
 * Generated event pages: /events/<id>/ from events.json. (No "Add to calendar" file:
 * removed 2026-12-01 at the church's request.)
 * See location.mjs for the template contract.
 */
import { html } from '../lib/html.mjs';
import { absoluteUrl } from '../lib/url.mjs';
import { formatDate, formatTime, isKnown } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { arrowLink } from '../partials/button.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { media } from '../partials/media.mjs';
import { videoFacade } from '../partials/video-facade.mjs';
import { youtubeId } from '../lib/youtube.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').GeneratedPage} GeneratedPage */
/** @typedef {import('../lib/types.mjs').ChurchEvent} ChurchEvent */

/** @param {BuildContext} ctx @param {string} slug */
const branchName = (ctx, slug) => (slug === 'all' ? 'All locations' : ctx.data.locations.branches.find((b) => b.slug === slug)?.name ?? slug);

/**
 * @param {BuildContext} ctx
 * @returns {GeneratedPage[]}
 */
export function routes(ctx) {
  return ctx.data.events.events.map((e) => {
    const where = branchName(ctx, e.branch);
    const venue = isKnown(e.venue) ? e.venue : '';
    return {
      route: `/events/${e.id}/`,
      meta: {
        title: e.title,
        description: `${e.title}: ${formatDate(e.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${where}. ${e.summary}`.slice(0, 158),
        modules: ['read-out', 'facade'],
        // Sample events are never offered to search engines as real ones.
        ...(e.sample
          ? {}
          : {
              jsonLd: {
                '@context': 'https://schema.org',
                '@type': 'Event',
                name: e.title,
                description: e.summary,
                startDate: e.start,
                ...(e.end ? { endDate: e.end } : {}),
                eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                location: { '@type': 'Place', name: venue || `${where} · ${ctx.site.name}` },
                organizer: { '@type': 'Organization', name: ctx.site.name, url: absoluteUrl('/') },
              },
            }),
      },
      render: (/** @type {BuildContext} */ c) => renderEvent(c, e),
    };
  });
}

/** @param {BuildContext} ctx @param {ChurchEvent} e */
function renderEvent(ctx, e) {
  const when = `${formatDate(e.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`;
  const time = `${formatTime(e.start)}${e.end ? ` to ${formatTime(e.end)}` : ''}`;
  return html`${pageHero({
      className: 'page-hero--event',
      eyebrow: e.sample ? 'Sample event' : 'Event',
      title: e.title,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Events', href: '/events/' }, { label: e.title }],
      backdrop: e.media ? media(ctx, e.media, { decorative: true, eager: true }) : undefined,
      facts: [
        { icon: 'calendar', label: 'Date', value: when },
        { icon: 'clock', label: 'Time', value: time },
        { icon: 'map-pin', label: 'Where', value: `${branchName(ctx, e.branch)}${isKnown(e.venue) ? ` · ${e.venue}` : ''}` },
      ],
    })}
    <section class="section event-detail" aria-label="About this event">
      <div class="container container--narrow stack stack--lg">
        ${e.sample ? html`<p class="sample-note">${icon('info')} This is a sample event showing how event pages will look. Real events will come from ChurchTrac.</p>` : ''}
        <p class="event-detail__summary">${e.summary}</p>
        ${e.media && youtubeId(e.media) ? videoFacade(ctx, { videoId: /** @type {string} */ (youtubeId(e.media)), title: e.title }) : ''}
        <p>${arrowLink({ label: 'All events', href: '/events/' })}</p>
      </div>
    </section>`;
}

