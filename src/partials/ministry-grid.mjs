// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';
import { serveCta } from './serve-cta.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx @param {string} slug */
const branchName = (ctx, slug) => (slug === 'all' ? 'All locations' : ctx.data.locations.branches.find((b) => b.slug === slug)?.name ?? slug);

/**
 * "All ministries" as image cards with just the title (e.g. "Youth Ministry").
 * Tapping a card opens a screen-wide BLUE panel right under that card's row
 * (ui/ministry-grid.js): the cards below move down to make room, like an expanding
 * gallery. The panel holds the ministry's description, location, who it's for, when
 * it meets, and "I'd like to serve". Tapping the same card (or the ×) closes it.
 * Each card carries data-branch, so the location chips filter the grid.
 * Without JS every card shows its details right underneath it.
 * Needs the "ministry-grid", "chips" and "dialog" modules.
 * @param {BuildContext} ctx
 * @param {any[]} items  ministries.json entries (or the suggested list)
 * @param {{ filter?: boolean }} [opts]
 */
export function ministryGrid(ctx, items, { filter = false } = {}) {
  return html`<ul class="min-grid" role="list" data-min-grid>
    ${items.map((m) => {
      const branch = m.branch ?? 'all';
      return html`<li${attrs({ class: 'min-grid__item', id: m.slug, 'data-filter-item': filter ? '' : null, 'data-branch': filter ? branch : null })}>
        <button type="button" class="min-card" aria-expanded="false" data-min-open disabled>
          <span class="min-card__media">${img(ctx, m.image ?? 'ministry', { decorative: true, sizes: '(min-width: 960px) 300px, 50vw' })}</span>
          <span class="min-card__title">${m.name}</span>
          <span class="min-card__icon" aria-hidden="true">${icon('plus')}</span>
        </button>
        <div class="min-info" data-min-info>
          <div class="min-info__text">
            <p class="min-info__chips">
              ${m.sample ? html`<span class="chip chip--sample">Sample</span>` : m.note ? html`<span class="chip chip--sample">${m.note}</span>` : ''}
              <span class="chip chip--on-dark">${icon('map-pin')}${branchName(ctx, branch)}</span>
            </p>
            <h3 class="min-info__title">${m.name}</h3>
            ${isKnown(m.summary) && m.summary !== 'Details coming soon.' ? html`<p class="min-info__summary">${stripDraft(m.summary)}</p>` : ''}
            <dl class="min-info__facts">
              <div><dt>${icon('users')}<span class="sr-only">Who it's for</span></dt><dd>${isKnown(m.forWho) ? m.forWho : 'Who it’s for: coming soon'}</dd></div>
              <div><dt>${icon('clock')}<span class="sr-only">When it meets</span></dt><dd>${isKnown(m.meets) ? m.meets : 'Meeting times coming soon'}</dd></div>
            </dl>
          </div>
          <div class="min-info__actions">${serveCta(ctx, { id: `min-${m.slug}` })}</div>
        </div>
      </li>`;
    })}
  </ul>`;
}
