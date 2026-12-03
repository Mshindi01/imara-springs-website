// @ts-check
import { html, attrs, raw } from '../lib/html.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/**
 * @typedef {{ id: string, lineage: 'lifespring' | 'imara' | 'merger' | 'merged', year: string,
 *   title: string, summary?: string, body?: { type: string, text?: string }[], image?: string | null,
 *   sample?: boolean }} Milestone
 *   about.json history.milestones, IN STORY ORDER (the CMS reorders them by dragging):
 *   events of the two churches before the merger (lifespring · imara), the merger, then
 *   the events of the united church (merged).
 */

/* Geometry (px): one column per event; three lanes. */
const COL = 230;
const LANE = { imara: 235, merged: 315, lifespring: 395 };
const HEIGHT = 690;
/* room before the first column for the lane name tags */
const LEAD = 190;

/**
 * Our history as a HORIZONTAL "Y": Nairobi Chapel Imara (top line) and Lifespring Chapel
 * (bottom line; older, so it starts further left) curve together at the merger,
 * then carry on as one line: Imara Springs Life Chapel. Each event is a dot with its
 * year and title; the one in the middle is crisp, the others fade (ui/timeline.js, like
 * the calendar reel). Tapping a faint one brings it to the middle; tapping the middle
 * one opens its story in a modal.
 * Without JS: the timeline scrolls sideways, and the full story list sits below it.
 * Needs the "timeline" and "dialog" modules.
 * @param {BuildContext} ctx
 * @param {{ lineages: Record<string, { name: string, short: string }>, milestones: Milestone[] }} history
 */
export function historyTimeline(ctx, history) {
  const items = history.milestones;
  const mergeIndex = items.findIndex((m) => m.lineage === 'merger');
  const m = mergeIndex < 0 ? items.length : mergeIndex;
  const x = (/** @type {number} */ i) => LEAD + i * COL + COL / 2;
  const lane = (/** @type {Milestone} */ e) => (e.lineage === 'lifespring' ? LANE.lifespring : e.lineage === 'imara' ? LANE.imara : LANE.merged);
  const width = LEAD + items.length * COL;

  // The lines: each church's line from its first event to the merger, curving into the middle.
  const first = (/** @type {string} */ lineage) => items.findIndex((e) => e.lineage === lineage);
  const xm = x(m);
  /** @param {number} y @param {number} startIndex */
  const branch = (y, startIndex) => {
    const x0 = x(Math.max(0, startIndex)) - COL * 0.45;
    const bend = xm - COL * 0.95;
    return `M${x0} ${y} L${Math.max(x0, bend)} ${y} C${xm - COL * 0.45} ${y} ${xm - COL * 0.5} ${LANE.merged} ${xm} ${LANE.merged}`;
  };
  const paths = [
    first('lifespring') >= 0 ? `<path class="tl-line tl-line--lifespring" d="${branch(LANE.lifespring, first('lifespring'))}"/>` : '',
    first('imara') >= 0 ? `<path class="tl-line tl-line--imara" d="${branch(LANE.imara, first('imara'))}"/>` : '',
    m < items.length ? `<path class="tl-line tl-line--merged" d="M${xm} ${LANE.merged} L${width - COL * 0.15} ${LANE.merged}"/>` : '',
  ].join('');

  const year = (/** @type {string} */ y) => (isKnown(y) ? y : 'Year to confirm');
  const lineageName = (/** @type {Milestone} */ e) => (e.lineage === 'merger' ? 'The merger' : history.lineages[e.lineage]?.name ?? '');

  // Lane name tags at the start of each line
  const tags = [
    first('lifespring') >= 0 ? { cls: 'lifespring', x: x(first('lifespring')) - COL * 0.45 - 10, y: LANE.lifespring, text: history.lineages.lifespring?.short } : null,
    first('imara') >= 0 ? { cls: 'imara', x: x(first('imara')) - COL * 0.45 - 10, y: LANE.imara, text: history.lineages.imara?.short } : null,
    m < items.length ? { cls: 'merged', x: xm + 14, y: LANE.merged, text: history.lineages.merged?.short } : null,
  ].filter(Boolean);

  return html`<div class="tl" data-timeline>
    <div class="tl__scroller" tabindex="0" role="region" aria-label="Our history, a timeline">
      <div class="tl__track" style="--w: ${width}px; --h: ${HEIGHT}px">
        <svg class="tl__lines" viewBox="0 0 ${width} ${HEIGHT}" width="${width}" height="${HEIGHT}" aria-hidden="true" focusable="false">${raw(paths)}</svg>
        ${tags.map(
          (t) => html`<span class="tl__tag tl__tag--${/** @type {any} */ (t).cls}" style="left: ${/** @type {any} */ (t).x}px; top: ${/** @type {any} */ (t).y}px" aria-hidden="true">${/** @type {any} */ (t).text}</span>`
        )}
        <ol class="tl__events" role="list">
        ${items.map((e, i) => {
          // Imara (top line) events rise above it, Lifespring (bottom line) events hang below;
          // the merger sits to the right of the join; after it, events alternate.
          const above = e.lineage === 'imara' || (e.lineage === 'merged' && (i - m) % 2 === 1);
          const id = `tl-${e.id}`;
          return html`<li${attrs({
            class: ['tl__event', `tl__event--${e.lineage}`, above ? 'is-above' : 'is-below'],
            style: `left: ${x(i)}px; top: ${lane(e)}px`,
            'data-tl-event': '',
            'data-dialog-trigger': '',
          })}>
            <span class="tl__dot" aria-hidden="true"></span>
            <button type="button" class="tl__card${e.image ? ' has-photo' : ''}" data-dialog-open="${id}" aria-haspopup="dialog">
              <span class="tl__stem" aria-hidden="true"></span>
              <span class="tl__label">
                <span class="tl__year">${year(e.year)}</span>
                <span class="tl__title">${stripDraft(e.title)}</span>
              </span>
              ${e.image ? html`<span class="tl__photo" aria-hidden="true">${img(ctx, e.image, { decorative: true, sizes: '120px' })}</span>` : ''}
            </button>
            <dialog class="modal modal--announcement" id="${id}" aria-labelledby="${id}-title">
              <div class="ann-modal">
                <button type="button" class="modal__close ann-modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
                ${e.image ? html`<div class="ann-modal__media">${img(ctx, e.image, { decorative: true, sizes: '(min-width: 760px) 720px, 100vw' })}</div>` : ''}
                <div class="ann-modal__body">
                  <p class="card__chips">
                    ${e.sample && sampleLabels() ? html`<span class="chip chip--sample">Sample</span>` : ''}
                    <span class="chip tl-chip tl-chip--${e.lineage}">${lineageName(e)}</span>
                  </p>
                  <p class="tl-modal__year">${year(e.year)}</p>
                  <h2 class="modal__title ann-modal__title" id="${id}-title">${stripDraft(e.title)}</h2>
                  ${e.summary ? html`<p class="ann-modal__lead">${stripDraft(e.summary)}</p>` : ''}
                  ${(e.body ?? []).filter((b) => b.text).map((b) => html`<p>${stripDraft(b.text ?? '')}</p>`)}
                </div>
              </div>
            </dialog>
          </li>`;
        })}
        </ol>
      </div>
    </div>
    <div class="tl__nav" data-tl-nav hidden>
      <button type="button" class="carousel__arrow" data-tl-step="-1">${icon('chevron-left')}<span class="sr-only">Earlier</span></button>
      <span class="tl__count" data-tl-count></span>
      <button type="button" class="carousel__arrow" data-tl-step="1">${icon('chevron-right')}<span class="sr-only">Later</span></button>
    </div>
    <ol class="tl-list" role="list">
      ${items.map(
        (e) => html`<li class="tl-list__item">
          <p class="tl-list__meta">${year(e.year)} · ${lineageName(e)}${e.sample && sampleLabels() ? ' · Sample' : ''}</p>
          <h4 class="tl-list__title">${stripDraft(e.title)}</h4>
          ${e.summary ? html`<p>${stripDraft(e.summary)}</p>` : ''}
        </li>`
      )}
    </ol>
  </div>`;
}
