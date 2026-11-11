// @ts-check
/**
 * facade.js: click-to-load YouTube and Google Maps (PRIVACY.md §2).
 * Nothing is requested from YouTube or Google until the visitor presses the button.
 * Demo facades (styleguide) only show a note.
 */

/** @param {HTMLElement} fig */
function setup(fig) {
  const button = /** @type {HTMLButtonElement | null} */ (fig.querySelector('.facade__play'));
  const frame = /** @type {HTMLElement | null} */ (fig.querySelector('.facade__frame'));
  if (!button || !frame) return;
  button.disabled = false;

  button.addEventListener('click', () => {
    const kind = fig.dataset.facade;
    if (fig.hasAttribute('data-demo')) {
      if (frame.querySelector('.facade__demo-note')) return;
      const note = document.createElement('p');
      note.className = 'facade__demo-note';
      note.setAttribute('role', 'status');
      note.textContent =
        kind === 'map'
          ? 'Demo: on a branch page, Google Maps would load here now (and only now).'
          : 'Demo: on a branch page, the YouTube video would load here now (and only now).';
      frame.append(note);
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.title = fig.dataset.title ?? (kind === 'map' ? 'Map' : 'Video');
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    if (kind === 'youtube') {
      const id = encodeURIComponent(fig.dataset.videoId ?? '');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
    } else {
      iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(fig.dataset.query ?? '')}&output=embed`;
    }
    frame.replaceChildren(iframe);
    iframe.focus();
  });
}

export function init() {
  document.querySelectorAll('[data-facade]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
