// @ts-check
import { html } from '../lib/html.mjs';
import { hasAsset } from '../lib/url.mjs';
import { youtubeId } from '../lib/youtube.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** Our own copy of a YouTube thumbnail (`npm run thumbs`), or null. @param {string} id */
export function videoThumb(id) {
  const path = `images/video/${id}.jpg`;
  return hasAsset(path) ? path : null;
}

/**
 * A media slot: a PHOTO or a YOUTUBE VIDEO (the CMS will offer both everywhere).
 *  - a photo key (photos.json id, placeholder id or "images/…")  → img()
 *  - a YouTube link (any form)                                    → a background video:
 *      our self-hosted thumbnail as the still (images/video/<id>.jpg), and ui/bg-video.js
 *      swaps in a muted, looping, chromeless player ONLY after the visitor allows
 *      "Videos & maps" (and not with reduced motion), with a Pause/Play button.
 *      Declined, no JS, or reduced motion: the still stays. Needs the "bg-video" module
 *      (loaded on every page; it only downloads when one is near the viewport).
 * @param {BuildContext} ctx
 * @param {string} key
 * @param {{ alt?: string, className?: string, eager?: boolean, decorative?: boolean, sizes?: string, fallback?: string }} [opts]
 *   fallback: the still to use when a video has no downloaded thumbnail yet (default "hero")
 */
export function media(ctx, key, opts = {}) {
  const id = youtubeId(key);
  if (!id) return img(ctx, key, opts);
  const { className, eager = false, sizes = '100vw', fallback = 'hero' } = opts;
  const still = videoThumb(id) ?? fallback;
  return html`<div class="${['bg-video', className].filter(Boolean).join(' ')}" data-bg-video="${id}">
    ${img(ctx, still, { decorative: true, eager, sizes, className: 'bg-video__still' })}
    <button type="button" class="bg-video__toggle" data-bg-video-toggle hidden aria-pressed="false">
      <span class="bg-video__toggle-pause">${icon('pause')}<span class="sr-only">Pause the background video</span></span>
      <span class="bg-video__toggle-play">${icon('play')}<span class="sr-only">Play the background video</span></span>
    </button>
  </div>`;
}
