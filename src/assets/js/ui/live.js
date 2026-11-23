// @ts-check
/**
 * live.js: the live service player on branch pages (partials/live-player.mjs).
 *
 * Click-to-load, always (PRIVACY.md §2; decided 2026-11-23: no autoplay): nothing loads
 * from YouTube until the visitor presses "Join live". That click starts the stream with
 * sound and YouTube's own controls, filling the border-to-border 16:9 frame.
 * Without JS the "Join live" button stays hidden and "Watch on YouTube" opens the stream.
 */

/** @param {string} id */
function embedUrl(id) {
  const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', controls: '1' });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`;
}

/** @param {HTMLElement} band */
function setup(band) {
  const player = /** @type {HTMLElement | null} */ (band.querySelector('[data-live]'));
  const join = /** @type {HTMLButtonElement | null} */ (band.querySelector('[data-live-join]'));
  if (!player || !join) return;
  join.hidden = false;

  join.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.title = `${player.dataset.title ?? 'Live service'} (live)`;
    iframe.src = embedUrl(player.dataset.videoId ?? '');
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(iframe);
    band.classList.add('is-playing');
    join.hidden = true;
    iframe.focus();
  });
}

export function init() {
  document.querySelectorAll('.live-band').forEach((band) => setup(/** @type {HTMLElement} */ (band)));
}
