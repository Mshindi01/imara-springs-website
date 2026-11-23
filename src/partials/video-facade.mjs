// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';
import { hasAsset } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * A click-to-load YouTube player (PRIVACY.md §2). Nothing loads from YouTube
 * until the visitor presses play; then ui/facade.js swaps in a youtube-nocookie.com
 * iframe. The thumbnail is OUR copy (images/sermons/<id>.jpg, downloaded once by
 * `npm run thumbs`), so showing it contacts nobody; without one, the poster placeholder.
 *  - unknown video id → a "coming soon" state with a channel link when known
 *  - demo: true → pressing play only shows a note (styleguide)
 * @param {BuildContext} ctx
 * @param {{ videoId?: string, title: string, channelUrl?: string, poster?: string, demo?: boolean }} props
 */
export function videoFacade(ctx, { videoId, title, channelUrl, poster = 'sermon', demo = false }) {
  const ready = demo || isKnown(videoId);
  const thumb = !demo && isKnown(videoId) ? `images/sermons/${videoId}.jpg` : '';
  const picture = thumb && hasAsset(thumb) ? thumb : poster;
  return html`<figure${attrs({
    class: ['facade', 'facade--video', !ready && 'facade--empty'],
    'data-facade': ready ? 'youtube' : null,
    'data-video-id': ready && !demo ? videoId : null,
    'data-title': title,
    'data-demo': demo ? '' : null,
  })}>
    <div class="facade__frame">
      ${img(ctx, picture, { decorative: true, sizes: '(min-width: 960px) 380px, 90vw' })}
      ${ready
        ? html`<button class="facade__play" type="button" disabled data-enable>
            <span class="facade__play-icon" aria-hidden="true">${icon('play')}</span>
            <span class="facade__play-label">Play<span class="sr-only">: ${title}</span></span>
          </button>`
        : html`<p class="facade__empty">${icon('clock')} Messages coming soon</p>`}
    </div>
    <figcaption class="facade__caption">
      <span class="facade__title">${title}</span>
      <span class="facade__note">${icon('info')} Playing loads YouTube, which may set cookies.${
        isKnown(channelUrl) ? html` <a href="${channelUrl}" target="_blank" rel="noopener">Watch on YouTube ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''
      }</span>
    </figcaption>
  </figure>`;
}
