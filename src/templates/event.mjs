// @ts-check
/**
 * Generated event pages: /events/<id>/ from events.json, each with an "Add to
 * calendar" file (/events/<id>/event.ics) written at build time.
 * See location.mjs for the template contract.
 */
import { html } from '../lib/html.mjs';
import { absoluteUrl } from '../lib/url.mjs';
import { formatDate, formatTime, isKnown } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { button, arrowLink } from '../partials/button.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { icsEvent } from '../lib/ics.mjs';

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
        modules: ['read-out'],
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
      files: [
        {
          name: 'event.ics',
          content: icsEvent({
            uid: `${e.id}@imarasprings`,
            title: e.title,
            description: e.summary,
            start: e.start,
            end: e.end,
            location: venue || `${where}, ${ctx.site.name}`,
            url: absoluteUrl(`/events/${e.id}/`),
          }),
        },
      ],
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
        <div class="cluster">
          ${button({
            label: 'Add to calendar',
            href: `/events/${e.id}/event.ics`,
            variant: 'secondary',
            iconName: 'calendar',
            extra: { download: `${e.id}.ics` },
          })}
          ${arrowLink({ label: 'All events', href: '/events/' })}
        </div>
        <p class="muted event-detail__note">The calendar file works with Google Calendar, Apple Calendar and Outlook. Nothing is shared with us.</p>
      </div>
    </section>`;
}

