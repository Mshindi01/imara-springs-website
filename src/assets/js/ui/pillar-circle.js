// @ts-check
/**
 * pillar-circle.js: the signature component (DESIGN_SYSTEM §3 + §5.5).
 *
 *  - The four dots become real buttons (aria-pressed, roving tabindex: arrow keys
 *    move between them, Home/End, Enter/Space selects).
 *  - Auto-advance every 8s (data-interval). A thin progress arc fills around the
 *    active dot; the arc's own animation is the timer, so pausing it pauses everything.
 *  - Each change: the photo ring dissolves (1.2s, --ease-in-out); the centre fades out
 *    (300ms) → the new name and tagline fade in, rising 8px and un-blurring (700ms);
 *    the tagline writes on; the active dot grows with --ease-spring (CSS).
 *  - Pauses on hover, focus within, a hidden tab and off-screen; stops after a user
 *    picks a pillar; a visible Pause/Play button (WCAG 2.2.2) also stops the orbit.
 *  - aria-live announces the pillar name only when a person picks one.
 *  - variant "page": emits `pillarchange` ({ slug, index, name, user }), follows
 *    /pillars/#slug deep links, updates the hash (replaceState) when a person picks,
 *    and honours `pillarhold` events ({ key, on }) from the rest of the page.
 *  - Reduced motion: no auto-advance, no orbit, instant swaps.
 */
import { writeOn } from '../motion/write-on.js';
import { dissolve, loadImage } from '../motion/crossfade.js';
import { ease, prefersReduced } from '../motion/tokens.js';

/**
 * @param {HTMLElement} root
 * @param {{ reducedMotion: boolean, onReducedMotionChange: (cb: (r: boolean) => void) => void }} ctx
 */
function setup(root, ctx) {
  const variant = root.dataset.pillarCircle;
  const interval = Number(root.dataset.interval) || 8000;
  const templates = /** @type {HTMLTemplateElement[]} */ ([...root.querySelectorAll('template[data-pillar]')]);
  const ring = /** @type {HTMLElement} */ (root.querySelector('.pc__ring'));
  const content = /** @type {HTMLElement} */ (root.querySelector('.pc__content'));
  const live = /** @type {HTMLElement} */ (root.querySelector('[data-pc-live]'));
  const controls = /** @type {HTMLElement} */ (root.querySelector('.pc__controls'));
  const pauseBtn = /** @type {HTMLButtonElement} */ (root.querySelector('.pc__pause'));
  const stage = /** @type {HTMLElement} */ (root.querySelector('.pc__stage'));
  if (!templates.length || !content) return;

  // Upgrade the decorative dots to buttons.
  const dots = [...root.querySelectorAll('.pc__dot')].map((span, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = span.className;
    b.setAttribute('style', span.getAttribute('style') ?? '');
    b.dataset.index = String(i);
    b.innerHTML = span.innerHTML; // progress arc + the label (the accessible name)
    b.setAttribute('aria-pressed', String(i === 0));
    b.tabIndex = i === 0 ? 0 : -1;
    span.replaceWith(b);
    return b;
  });

  let index = 0;
  let playing = !ctx.reducedMotion;
  let token = 0;
  /** @type {Set<string>} */
  const holds = new Set();
  /** @type {Animation | null} */
  let progress = null;

  const reduced = () => prefersReduced();

  const syncStill = () => {
    root.classList.toggle('is-still', !playing || holds.has('offscreen') || holds.has('hidden') || reduced());
    const on = /** @type {HTMLElement} */ (pauseBtn.querySelector('.pc__pause-on'));
    const off = /** @type {HTMLElement} */ (pauseBtn.querySelector('.pc__pause-off'));
    on.hidden = !playing;
    off.hidden = playing;
  };

  const applyHolds = () => {
    syncStill();
    if (!progress) return;
    if (!playing || holds.size) progress.pause();
    else progress.play();
  };

  const stopProgress = () => {
    progress?.cancel();
    progress = null;
    dots.forEach((d) => d.classList.remove('is-timing'));
  };

  const startProgress = () => {
    stopProgress();
    if (!playing || reduced()) return applyHolds();
    const dot = dots[index];
    const circle = dot.querySelector('.pc__progress circle');
    if (!circle) return;
    dot.classList.add('is-timing');
    const anim = circle.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: interval, easing: 'linear', fill: 'forwards' });
    progress = anim;
    anim.finished.then(() => progress === anim && select((index + 1) % templates.length, { user: false })).catch(() => {});
    applyHolds();
  };

  /** Swap the centre content (out 300ms → in 700ms) and write the tagline on. @param {number} i */
  const swapContent = async (i) => {
    const mine = ++token;
    const tpl = templates[i];
    if (!reduced()) {
      await content
        .animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }], {
          duration: 300,
          easing: ease('in-out'),
          fill: 'forwards',
        })
        .finished.catch(() => {});
      if (mine !== token) return;
    }
    content.style.setProperty('--dot', `var(--${tpl.dataset.color})`);
    content.replaceChildren(tpl.content.cloneNode(true));
    content.getAnimations().forEach((a) => a.cancel());
    const tagline = /** @type {HTMLElement | null} */ (content.querySelector('[data-write-on]'));
    if (reduced()) {
      tagline?.classList.add('wo-ready');
      return;
    }
    content.animate(
      [
        { opacity: 0, transform: 'translateY(8px)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ],
      { duration: 700, easing: ease('in-out') }
    );
    if (tagline) writeOn(tagline, { delay: 250 });
  };

  /**
   * @param {number} i
   * @param {{ user: boolean, focus?: boolean, silent?: boolean }} opts
   */
  const select = (i, { user, focus = false, silent = false }) => {
    const changed = i !== index;
    const old = dots[index];
    index = i;
    dots.forEach((d, n) => {
      const on = n === i;
      d.classList.toggle('is-active', on);
      d.setAttribute('aria-pressed', String(on));
      d.tabIndex = on ? 0 : -1;
    });
    if (focus) dots[i].focus();
    if (user) {
      playing = false; // a person chose: stop auto-advance
      if (!silent) live.textContent = `${dots[i].textContent?.trim()}`;
      // /pillars/: keep the address shareable (no new history entry, no scroll)
      const slug = templates[i].dataset.pillar;
      if (variant === 'page' && slug && location.hash !== `#${slug}`) history.replaceState(null, '', `#${slug}`);
    }
    if (changed) {
      old.classList.remove('is-timing');
      const tpl = templates[i];
      dissolve(ring, (back) => loadImage(/** @type {HTMLImageElement} */ (back), tpl.dataset.photo ?? ''), { selector: '.pc__photo' });
      swapContent(i);
      if (variant === 'page') {
        root.dispatchEvent(
          new CustomEvent('pillarchange', { bubbles: true, detail: { slug: tpl.dataset.pillar, index: i, name: dots[i].textContent?.trim(), user } })
        );
      }
    }
    startProgress();
  };

  // Dots: click / keyboard (roving focus)
  dots.forEach((d, i) => d.addEventListener('click', () => select(i, { user: true })));
  root.querySelector('.pc__dots')?.addEventListener('keydown', (e) => {
    const ev = /** @type {KeyboardEvent} */ (e);
    const current = dots.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
    if (current < 0) return;
    const n = dots.length;
    const map = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1, Home: 0, End: n - 1 };
    if (!(ev.key in map)) return;
    ev.preventDefault();
    const to = (map[/** @type {keyof typeof map} */ (ev.key)] + n) % n;
    dots.forEach((d, k) => (d.tabIndex = k === to ? 0 : -1));
    dots[to].focus();
  });

  // Pause / play
  controls.hidden = ctx.reducedMotion;
  pauseBtn.addEventListener('click', () => {
    playing = !playing;
    if (playing && !progress) startProgress();
    applyHolds();
  });

  // Holds: hover, focus within, hidden tab, off-screen
  const hold = (/** @type {string} */ key, /** @type {boolean} */ on) => {
    on ? holds.add(key) : holds.delete(key);
    applyHolds();
  };
  stage.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hold('hover', true));
  stage.addEventListener('pointerleave', () => hold('hover', false));
  root.addEventListener('focusin', () => hold('focus', true));
  root.addEventListener('focusout', (e) => !root.contains(/** @type {Node | null} */ (e.relatedTarget)) && hold('focus', false));
  document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
  // Other parts of the page can hold the timer too (the /pillars/ detail area while
  // someone reads it): dispatch `pillarhold` with { key, on } on the circle.
  root.addEventListener('pillarhold', (e) => {
    const { key, on } = /** @type {CustomEvent<{ key: string, on: boolean }>} */ (e).detail ?? {};
    if (key) hold(`ext-${key}`, Boolean(on));
  });

  let started = false;
  holds.add('offscreen');
  new IntersectionObserver(
    ([entry]) => {
      hold('offscreen', !entry.isIntersecting);
      if (entry.isIntersecting && !started) {
        started = true;
        const tagline = /** @type {HTMLElement | null} */ (content.querySelector('[data-write-on]'));
        if (tagline) writeOn(tagline, { delay: 300 });
        startProgress();
      }
    },
    { threshold: 0.3 }
  ).observe(stage);

  // Deep links (/pillars/#grow)
  if (variant === 'page') {
    const fromHash = () => {
      const i = templates.findIndex((t) => `#${t.dataset.pillar}` === location.hash);
      if (i >= 0) select(i, { user: true, silent: true });
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  // Reduced motion switched on or off (OS or styleguide toggle)
  ctx.onReducedMotionChange((isReduced) => {
    controls.hidden = isReduced;
    playing = !isReduced && playing;
    if (isReduced) {
      stopProgress();
      content.querySelectorAll('[data-write-on]').forEach((t) => t.classList.add('wo-ready'));
    }
    syncStill();
  });

  syncStill();
}

/** @param {{ reducedMotion: boolean, onReducedMotionChange: (cb: (r: boolean) => void) => void }} ctx */
export function init(ctx) {
  document.querySelectorAll('[data-pillar-circle]').forEach((el) => setup(/** @type {HTMLElement} */ (el), ctx));
}
