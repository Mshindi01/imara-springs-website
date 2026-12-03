// @ts-check
import { html } from '../../lib/html.mjs';
import { upcomingEvents } from '../../lib/data.mjs';
import { arrowLink } from '../button.mjs';
import { eventCard } from '../cards.mjs';

/**
 * 6b · Events: the next few upcoming events (events.json) + All events →. Renders ONLY
 * when there is something coming up (Part C: the CMS / ChurchTrac feed fills it).
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "events"
 */
export function homeEvents(ctx, s) {
  const items = upcomingEvents(ctx.data.events.events, { limit: s.count ?? 3, featuredFirst: true });
  if (!items.length) return html``;
  return html`<section class="section section--mist home-events" aria-labelledby="home-events-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">${s.eyebrow}</p>
          <h2 id="home-events-title">${s.title}</h2>
        </div>
        ${arrowLink({ label: s.link.label, href: s.link.href })}
      </div>
      <ul class="home-events__grid" role="list" data-reveal-stagger>
        ${items.map((e) => html`<li>${eventCard(ctx, e, { idPrefix: 'home-ev' })}</li>`)}
      </ul>
    </div>
  </section>`;
}
