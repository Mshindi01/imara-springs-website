// @ts-check
import { html } from '../lib/html.mjs';
import { icon } from './icon.mjs';

/**
 * A small modal (native <dialog>, opened by ui/dialog.js). Openers are buttons with
 * data-dialog-open="<id>"; they stay hidden until the module runs, and anything marked
 * data-dialog-fallback="<id>" (the same message, inline) shows instead. Needs the "dialog" module.
 * @param {{ id: string, title: string, body: unknown, actions?: unknown }} props
 */
export function modal({ id, title, body, actions }) {
  return html`<dialog class="modal" id="${id}" aria-labelledby="${id}-title">
    <div class="modal__inner">
      <button type="button" class="modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
      <h2 class="modal__title" id="${id}-title">${title}</h2>
      <div class="modal__body">${typeof body === 'string' ? html`<p>${body}</p>` : body}</div>
      ${actions ? html`<div class="modal__actions">${actions}</div>` : ''}
    </div>
  </dialog>`;
}

/**
 * The photo lightbox (one per page): ui/lightbox.js fills it from links marked
 * data-lightbox="<group>" (each wraps an <img>; data-caption optional).
 * Without JS those links simply open the image.
 */
export function lightbox() {
  return html`<dialog class="lightbox" id="lightbox" aria-label="Photo viewer">
    <div class="lightbox__inner">
      <figure class="lightbox__figure">
        <div class="lightbox__frame" data-lightbox-frame></div>
        <figcaption class="lightbox__caption"><span data-lightbox-caption></span> <span class="lightbox__count" data-lightbox-count></span></figcaption>
      </figure>
      <button type="button" class="lightbox__btn lightbox__prev" data-lightbox-prev>${icon('chevron-left')}<span class="sr-only">Previous photo</span></button>
      <button type="button" class="lightbox__btn lightbox__next" data-lightbox-next>${icon('chevron-right')}<span class="sr-only">Next photo</span></button>
      <button type="button" class="lightbox__btn lightbox__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
    </div>
  </dialog>`;
}
