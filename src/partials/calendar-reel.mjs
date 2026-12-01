// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { monthOf } from '../lib/format.mjs';
import { groupByMonth } from '../lib/data.mjs';
import { icon } from './icon.mjs';
import { eventCard } from './cards.mjs';
import { chips } from './ui.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').ChurchEvent} ChurchEvent */

/**
 * The calendar reel (/ministries/): this month's events as cards on a line. The card in
 * the middle is full size; the others shrink and fade with distance; tapping a faint
 * card brings it to the middle (ui/calendar-reel.js). Month arrows step through the
 * months that have events. "View full calendar" opens every event, grouped by month,
 * in a modal, with the location chips.
 *
 * This month has no events? The next month with events shows ("Coming up in …").
 * No JS: the reel is a plain scrolling row, and the full list sits on the page below.
 * Needs the "calendar-reel" and "chips" modules.
 *
 * @param {BuildContext} ctx
 * @param {ChurchEvent[]} events  upcoming events, sorted by date
 * @param {{ id: string, title: string, today?: Date }} opts
 */
export function calendarReel(ctx, events, { id, title, today = new Date() }) {
  const months = groupByMonth(events, (e) => e.start, monthOf);
  if (!months.length) return '';
  const thisMonth = monthOf(today.toISOString()).key;
  const current = months.find((m) => m.key === thisMonth) ?? months[0];
  const comingUp = current.key !== thisMonth;

  return html`<div class="cal-reel" data-cal-reel id="${id}">
    <div class="cal-reel__bar">
      <div class="cal-reel__months">
        <button type="button" class="cal-reel__month-btn" data-cal-month="-1" hidden>${icon('chevron-left')}<span class="sr-only">Previous month</span></button>
        <p class="cal-reel__month" aria-live="polite">
          <span class="cal-reel__month-note" data-cal-note>${comingUp ? 'Coming up in' : 'This month'}</span>
          <span class="cal-reel__month-name" data-cal-month-name>${current.label}</span>
        </p>
        <button type="button" class="cal-reel__month-btn" data-cal-month="1" hidden>${icon('chevron-right')}<span class="sr-only">Next month</span></button>
      </div>
      <button type="button" class="btn btn--outline btn--sm" data-cal-full-open hidden>${icon('calendar')}<span>View full calendar</span></button>
    </div>

    ${months.map(
      (m) => html`<div${attrs({ class: 'cal-reel__panel', 'data-month': m.key, 'data-label': m.label, hidden: m.key !== current.key })}>
        <ul class="cal-reel__track" role="list" tabindex="0" aria-label="${title}: ${m.label}">
          ${m.items.map((e) => html`<li class="cal-reel__item">${eventCard(ctx, e, { headingTag: 'h3', idPrefix: `${id}-reel` })}</li>`)}
        </ul>
      </div>`
    )}

    <div class="cal-reel__nav" data-cal-nav hidden>
      <button type="button" class="carousel__arrow" data-cal-step="-1">${icon('chevron-left')}<span class="sr-only">Previous event</span></button>
      <span class="cal-reel__count" data-cal-count></span>
      <button type="button" class="carousel__arrow" data-cal-step="1">${icon('chevron-right')}<span class="sr-only">Next event</span></button>
    </div>

    <section class="cal-full" data-cal-full aria-labelledby="${id}-full-title">
      <div class="cal-full__head">
        <h3 class="cal-full__title" id="${id}-full-title">Full calendar</h3>
        ${chips({
          label: 'Show events for',
          key: 'show',
          target: `#${id}-list`,
          items: [{ value: 'all', label: 'All locations' }, ...ctx.data.locations.branches.map((b) => ({ value: b.slug, label: b.name }))],
        })}
      </div>
      <div class="month-list" id="${id}-list">
        ${months.map(
          (g) => html`<section class="month" aria-labelledby="${id}-m-${g.key}">
            <h4 class="month__title" id="${id}-m-${g.key}">${g.label}</h4>
            <ul class="month__items" role="list">${g.items.map((e) => html`<li>${eventCard(ctx, e, { headingTag: 'h4', filter: true, idPrefix: `${id}-cal` })}</li>`)}</ul>
          </section>`
        )}
      </div>
    </section>

    <dialog class="modal modal--calendar" data-cal-dialog aria-labelledby="${id}-dialog-title">
      <div class="modal__inner">
        <button type="button" class="modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
        <h2 class="modal__title" id="${id}-dialog-title">${title}</h2>
        <div data-cal-full-slot></div>
      </div>
    </dialog>
  </div>`;
}
