// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';

/**
 * A click-to-load Google Map (PRIVACY.md §2). Before the click: a branded map
 * illustration (CSS only), a "Show map" button and a "Get directions" link.
 *  - unknown map query → "Map coming soon"
 *  - demo: true → the button only shows a note (styleguide)
 * @param {{ query?: string, label: string, directionsUrl?: string, demo?: boolean }} props
 */
export function mapFacade({ query, label, directionsUrl, demo = false }) {
  const ready = demo || isKnown(query);
  return html`<figure${attrs({
    class: ['facade', 'facade--map', !ready && 'facade--empty'],
    'data-facade': ready ? 'map' : null,
    'data-query': ready && !demo ? query : null,
    'data-title': `Map: ${label}`,
    'data-demo': demo ? '' : null,
  })}>
    <div class="facade__frame">
      <div class="facade__map-art" aria-hidden="true">
        <span class="facade__pin">${icon('map-pin')}</span>
      </div>
      ${ready
        ? html`<button class="facade__play facade__play--map" type="button" disabled data-enable>
            ${icon('map-pin')}<span class="facade__play-label">Show map<span class="sr-only">: ${label}</span></span>
          </button>`
        : html`<p class="facade__empty">${icon('map-pin')} Map coming soon</p>`}
    </div>
    <figcaption class="facade__caption">
      <span class="facade__title">${label}</span>
      <span class="facade__note">${icon('info')} Showing the map loads Google Maps, which may set cookies.${
        isKnown(directionsUrl) ? html` <a href="${directionsUrl}" target="_blank" rel="noopener">Get directions ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''
      }</span>
    </figcaption>
  </figure>`;
}
