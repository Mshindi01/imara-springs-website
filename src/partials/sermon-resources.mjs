// @ts-check
import { html } from '../lib/html.mjs';
import { asset } from '../lib/url.mjs';
import { stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { sampleLabels } from '../lib/samples.mjs';

/**
 * @typedef {{ title: string, description?: string, file?: string, url?: string,
 *   type?: 'PDF' | 'Slides' | 'Audio' | 'Link' | string, sample?: boolean }} SermonResource
 *   file: a path inside assets/ (downloads); url: an outside link (opens in a new tab)
 */

const TYPE_ICON = /** @type {Record<string, string>} */ ({ PDF: 'file-text', Slides: 'presentation', Audio: 'headphones', Link: 'link' });

/** One resource: tap to open its description and the download. @param {SermonResource} r */
function item(r) {
  const external = !r.file && r.url;
  const href = r.file ? asset(r.file) : r.url;
  return html`<details class="res-item">
    <summary class="res-item__head">
      <span class="res-item__icon" aria-hidden="true">${icon(TYPE_ICON[r.type ?? ''] ?? 'file-text')}</span>
      <span class="res-item__name">
        <span class="res-item__title">${r.title}</span>
        <span class="res-item__type">${r.type ?? 'File'}${r.sample && sampleLabels() ? ' · Sample' : ''}</span>
      </span>
      ${icon('chevron-down', { className: 'res-item__chevron' })}
    </summary>
    <div class="res-item__body">
      ${r.description ? html`<p>${stripDraft(r.description)}</p>` : ''}
      ${href
        ? external
          ? html`<a class="btn btn--primary btn--sm" href="${href}" target="_blank" rel="noopener">${icon('arrow-up-right')}<span>Open</span><span class="sr-only">: ${r.title} (opens in a new tab)</span></a>`
          : html`<a class="btn btn--primary btn--sm" href="${href}" download>${icon('download')}<span>Download</span><span class="sr-only">: ${r.title}</span></a>`
        : html`<p class="muted">Coming soon.</p>`}
    </div>
  </details>`;
}

/**
 * Sermon resources (notes, slides, audio, links) under a sermon: a "Resources (n)"
 * button opens a modal listing them; tapping one opens its description and a Download
 * button (native <details>, so it also works without JS). Without JS the list shows
 * inline under the sermon instead of the button ("dialog" module).
 * @param {{ id: string, title: string, resources: SermonResource[] }} props  id: unique per page
 */
export function sermonResources({ id, title, resources }) {
  if (!resources?.length) return '';
  const dialogId = `res-${id}`;
  const list = html`<div class="res-list">${resources.map(item)}</div>`;
  return html`<div class="sermon-res">
    <button type="button" class="sermon-res__open" data-dialog-open="${dialogId}" aria-haspopup="dialog" hidden>
      ${icon('file-text')}<span>Resources (${resources.length})</span><span class="sr-only">: ${title}</span>
    </button>
    <details class="sermon-res__inline" data-dialog-fallback="${dialogId}">
      <summary>${icon('file-text')} Resources (${resources.length})</summary>
      ${list}
    </details>
    <dialog class="modal modal--resources" id="${dialogId}" aria-labelledby="${dialogId}-title">
      <div class="modal__inner">
        <button type="button" class="modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
        <p class="eyebrow">Sermon resources</p>
        <h2 class="modal__title" id="${dialogId}-title">${title}</h2>
        <p class="modal__body">Tap a resource to see what it is, then download it.</p>
        ${list}
      </div>
    </dialog>
  </div>`;
}
