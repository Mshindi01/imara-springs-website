// @ts-check
import { html } from '../../lib/html.mjs';
import { sortedAnnouncements } from '../../lib/data.mjs';
import { arrowLink } from '../button.mjs';
import { announcementCard } from '../cards.mjs';

/**
 * 6 · Announcements: 1 featured + 2 announcements + Full calendar →. Renders ONLY when
 * there are announcements (events have their own section, home-events.mjs).
 * @param {import('../../lib/types.mjs').BuildContext} ctx
 * @param {any} s  home.json section "happening"
 */
export function homeHappening(ctx, s) {
  const items = sortedAnnouncements(ctx.data.announcements.announcements, { limit: s.count ?? 3 });
  if (!items.length) return html``;
  return html`<section class="section home-happening" aria-labelledby="home-happening-title">
    <div class="container">
      <div class="section-bar" data-reveal>
        <div class="stack">
          <p class="eyebrow">${s.eyebrow}</p>
          <h2 id="home-happening-title">${s.title}</h2>
        </div>
        ${arrowLink({ label: s.link.label, href: s.link.href })}
      </div>
      <div class="home-happening__grid" data-reveal-stagger>
        ${items.map((a) => announcementCard(ctx, a))}
      </div>
    </div>
  </section>`;
}
