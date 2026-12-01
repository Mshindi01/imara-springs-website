// @ts-check
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { icon } from './icon.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * The cookie prompt (a screen-wide bar along the bottom, deep blue) + the settings dialog. Both start hidden;
 * ui/consent.js shows the card on a first visit and wires the buttons
 * (DESIGN_SYSTEM: consent). Copy: cookies.json. Without JS nothing shows and every
 * embed stays click-to-load.
 * @param {BuildContext} ctx
 */
export function consent(ctx) {
  const { prompt, settings } = ctx.data.cookies;
  return html`<section class="consent" data-consent hidden aria-labelledby="consent-title">
    <div class="container consent__inner">
    <div class="consent__text">
      <h2 class="consent__title" id="consent-title">${icon('cookie')}${prompt.title}</h2>
      <p>${prompt.text} <a href="${url('/cookies/')}">Cookie policy</a></p>
    </div>
    <div class="consent__actions">
      <button type="button" class="btn btn--primary btn--sm" data-consent-accept>${prompt.accept}</button>
      <button type="button" class="btn btn--outline-on-dark btn--sm" data-consent-decline>${prompt.decline}</button>
      <button type="button" class="consent__settings" data-consent-settings>${prompt.settings}</button>
    </div>
    </div>
  </section>
  <dialog class="modal modal--consent" id="cookie-settings" aria-labelledby="cookie-settings-title">
    <div class="modal__inner">
      <button type="button" class="modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
      <h2 class="modal__title" id="cookie-settings-title">${settings.title}</h2>
      <p class="modal__body">${settings.lead}</p>
      <ul class="consent-options" role="list">
        ${settings.categories.map(
          (/** @type {{ id: string, title: string, text: string, locked?: string }} */ c) => html`<li class="consent-option">
            <div>
              <h3 class="consent-option__title" id="consent-${c.id}-label">${c.title}</h3>
              <p class="consent-option__text">${c.text}</p>
            </div>
            ${c.locked
              ? html`<span class="consent-option__locked">${c.locked}</span>`
              : html`<label class="switch">
                  <input type="checkbox" name="consent-${c.id}" aria-labelledby="consent-${c.id}-label">
                  <span class="switch__track" aria-hidden="true"><span class="switch__thumb"></span></span>
                </label>`}
          </li>`
        )}
      </ul>
      <div class="modal__actions">
        <button type="button" class="btn btn--primary" data-consent-save>${settings.save}</button>
        <button type="button" class="btn btn--outline" data-consent-accept-all>${settings.acceptAll}</button>
      </div>
    </div>
  </dialog>`;
}
