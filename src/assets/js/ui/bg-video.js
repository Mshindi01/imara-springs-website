// @ts-check
/**
 * bg-video.js: background videos from YouTube (partials/media.mjs, [data-bg-video]).
 *
 * Privacy first: a still (our own thumbnail) shows until the visitor allows
 * "Videos & maps" (ui/consent-state.js). Then, and only then, a muted, looping,
 * chromeless youtube-nocookie player fades in over the still. Withdrawing consent
 * removes it again.
 *  - Reduced motion: never plays.
 *  - WCAG 2.2.2: a visible Pause/Play button (moved to the section corner so it sits
 *    above the content); the video also pauses while off-screen.
 */
import { onConsent } from './consent-state.js';
import { prefersReduced } from '../motion/tokens.js';

/** @param {string} id */
function embedUrl(id) {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: id, // loop needs the playlist to be the same video
    controls: '0',
    disablekb: '1',
    playsinline: '1',
    rel: '0',
    iv_load_policy: '3', // no annotations
    cc_load_policy: '0', // no captions over a silent background
    modestbranding: '1',
    enablejsapi: '1',
    origin: location.origin,
  });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`;
}

/** @param {HTMLIFrameElement} iframe @param {string} func @param {unknown[]} [args] */
function command(iframe, func, args = []) {
  iframe.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
}

/**
 * Captions the uploader switched on by default ignore cc_load_policy=0, so unload
 * YouTube's captions module through the player API once the player is ready.
 * @param {HTMLIFrameElement} iframe
 */
function noCaptions(iframe) {
  for (const wait of [600, 1800, 4000]) {
    setTimeout(() => {
      command(iframe, 'unloadModule', ['captions']);
      command(iframe, 'unloadModule', ['cc']);
    }, wait);
  }
}

/** @param {HTMLElement} box */
function setup(box) {
  const id = box.dataset.bgVideo ?? '';
  const toggle = /** @type {HTMLButtonElement | null} */ (box.querySelector('[data-bg-video-toggle]'));
  if (!id || !toggle) return;
  // The media layer sits under the content; put the button on the section so it can be pressed.
  const section = /** @type {HTMLElement} */ (box.closest('section') ?? box.parentElement ?? box);
  if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
  section.append(toggle);

  /** @type {HTMLIFrameElement | null} */
  let iframe = null;
  let paused = false; // the visitor's own choice
  let visible = false;

  const setButton = () => {
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.classList.toggle('is-paused', paused);
  };
  const sync = () => {
    if (!iframe) return;
    command(iframe, !paused && visible ? 'playVideo' : 'pauseVideo');
  };

  const start = () => {
    if (iframe || prefersReduced()) return;
    iframe = document.createElement('iframe');
    iframe.className = 'bg-video__frame';
    iframe.title = 'Background video (no sound)';
    iframe.tabIndex = -1;
    iframe.setAttribute('aria-hidden', 'true');
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = embedUrl(id);
    // Fade in once YouTube's own loading spinner is past.
    iframe.addEventListener(
      'load',
      () => {
        if (iframe) noCaptions(iframe);
        setTimeout(() => box.classList.add('is-playing'), 1200);
      },
      { once: true }
    );
    box.append(iframe);
    toggle.hidden = false;
    setButton();
  };
  const stop = () => {
    iframe?.remove();
    iframe = null;
    box.classList.remove('is-playing');
    toggle.hidden = true;
  };

  toggle.addEventListener('click', () => {
    paused = !paused;
    setButton();
    sync();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(box);
  } else {
    visible = true;
  }

  onConsent((c) => (c?.media ? start() : stop()));
}

export function init() {
  document.querySelectorAll('[data-bg-video]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
