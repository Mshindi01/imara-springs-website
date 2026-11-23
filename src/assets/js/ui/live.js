// @ts-check
/**
 * live.js: the live service player on branch pages (partials/live-player.mjs).
 *
 * Default (privacy first, PRIVACY.md §2): nothing loads from YouTube until the visitor
 * presses "Join live"; that click starts the stream with sound and YouTube's controls.
 *
 * site.json live.autoplayMuted = true: the stream starts muted, without controls, as
 * soon as the page opens, like a window into the room. "Join live" then switches to
 * sound + controls, and "Pause preview" (WCAG 2.2.2: moving content needs a pause)
 * unloads it. Reduced motion: never autoplays.
 */

/** @param {string} id @param {{ muted: boolean }} opts */
function embedUrl(id, { muted }) {
  const params = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    playsinline: '1',
    ...(muted ? { mute: '1', controls: '0', disablekb: '1' } : { controls: '1' }),
  });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`;
}

/** @param {HTMLElement} band @param {{ reducedMotion: boolean }} ctx */
function setup(band, ctx) {
  const player = /** @type {HTMLElement | null} */ (band.querySelector('[data-live]'));
  const join = /** @type {HTMLButtonElement | null} */ (band.querySelector('[data-live-join]'));
  const pause = /** @type {HTMLButtonElement | null} */ (band.querySelector('[data-live-pause]'));
  if (!player || !join || !pause) return;
  const id = player.dataset.videoId ?? '';
  const title = player.dataset.title ?? 'Live service';
  const poster = player.innerHTML;
  join.hidden = false;

  /** @param {{ muted: boolean }} opts */
  const load = ({ muted }) => {
    const iframe = document.createElement('iframe');
    iframe.title = `${title} (live)`;
    iframe.src = embedUrl(id, { muted });
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    if (muted) iframe.tabIndex = -1; // a silent preview: the buttons are the controls
    player.replaceChildren(iframe);
    band.classList.add('is-playing');
    band.classList.toggle('is-preview', muted);
    pause.hidden = !muted;
    join.hidden = !muted;
    if (!muted) iframe.focus();
  };

  const stop = () => {
    player.innerHTML = poster;
    band.classList.remove('is-playing', 'is-preview');
    pause.hidden = true;
    join.hidden = false;
    join.focus();
  };

  join.addEventListener('click', () => load({ muted: false }));
  pause.addEventListener('click', stop);

  if (player.hasAttribute('data-autoplay') && !ctx.reducedMotion) load({ muted: true });
}

/** @param {{ reducedMotion: boolean }} ctx */
export function init(ctx) {
  document.querySelectorAll('.live-band').forEach((band) => setup(/** @type {HTMLElement} */ (band), ctx));
}
