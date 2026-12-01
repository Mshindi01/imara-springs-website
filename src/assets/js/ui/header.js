// @ts-check
/**
 * header.js
 *  - a soft shadow once the page scrolls
 *  - mega-menus: disclosure buttons next to the section links; open on click, or on
 *    hover (mouse, with intent delays); Esc closes and returns focus; click outside or
 *    focus leaving closes. Fade + 6px drop, 250ms --ease-out (CSS). While a panel is
 *    open, html.nav-open fades in .nav-scrim: the page under the header softly blurs.
 *  - the mobile menu: a modal <dialog> (focus stays inside, Esc closes), body scroll
 *    locked, slides in over 400ms. Without JS the Menu link jumps to the footer nav.
 */

/** @param {HTMLElement} header */
function scrollShadow(header) {
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px;';
  document.body.prepend(sentinel);
  new IntersectionObserver(([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting)).observe(sentinel);
}

/** @param {HTMLElement} header */
function megaMenus(header) {
  const root = document.documentElement;
  const items = /** @type {HTMLElement[]} */ ([...header.querySelectorAll('[data-menu-item]')]);
  /** @type {HTMLElement | null} */
  let openItem = null;
  /** @type {number | undefined} */
  let timer;

  const parts = (/** @type {HTMLElement} */ item) => ({
    button: /** @type {HTMLButtonElement} */ (item.querySelector('.site-nav__toggle')),
    panel: /** @type {HTMLElement} */ (item.querySelector('.mega')),
  });

  const close = (/** @type {HTMLElement} */ item, { focus = false } = {}) => {
    const { button, panel } = parts(item);
    button.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    const done = () => {
      if (button.getAttribute('aria-expanded') === 'false') panel.hidden = true;
    };
    panel.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 300);
    if (openItem === item) openItem = null;
    if (!openItem) root.classList.remove('nav-open');
    if (focus) button.focus();
  };

  const open = (/** @type {HTMLElement} */ item) => {
    if (openItem && openItem !== item) close(openItem);
    const { button, panel } = parts(item);
    button.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('is-open')));
    openItem = item;
    root.classList.add('nav-open');
  };

  for (const item of items) {
    const { button, panel } = parts(item);
    if (!button || !panel) continue;
    button.hidden = false;

    button.addEventListener('click', () => (button.getAttribute('aria-expanded') === 'true' ? close(item) : open(item)));

    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      timer = window.setTimeout(() => open(item), openItem ? 0 : 90);
    });
    item.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(timer);
      timer = window.setTimeout(() => close(item), 220);
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        e.stopPropagation();
        close(item, { focus: true });
      }
    });

    item.addEventListener('focusout', (e) => {
      const to = /** @type {Node | null} */ (e.relatedTarget);
      if (to && !item.contains(to) && button.getAttribute('aria-expanded') === 'true') close(item);
    });
  }

  document.addEventListener('click', (e) => {
    if (openItem && !openItem.contains(/** @type {Node} */ (e.target))) close(openItem);
  });
}

/** @param {HTMLElement} header */
function mobileMenu(header) {
  const toggle = /** @type {HTMLButtonElement | null} */ (header.querySelector('.menu-toggle--button'));
  const dialog = /** @type {HTMLDialogElement | null} */ (header.querySelector('#mobile-menu'));
  if (!toggle || !dialog || typeof dialog.showModal !== 'function') return;
  toggle.hidden = false;
  const root = document.documentElement;

  const openMenu = () => {
    dialog.showModal();
    root.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add('is-open')));
  };

  const closeMenu = () => {
    dialog.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
    const finish = () => dialog.open && dialog.close();
    dialog.addEventListener('transitionend', finish, { once: true });
    setTimeout(finish, 450);
  };

  toggle.addEventListener('click', openMenu);
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', closeMenu);
  // Esc: animate out instead of the instant native close.
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeMenu();
  });
  dialog.addEventListener('close', () => {
    root.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  });
  // Following a link inside the menu (incl. #anchors on this page) closes it.
  dialog.addEventListener('click', (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest('a')) closeMenu();
  });
  // Close if the viewport grows to the desktop layout.
  matchMedia('(min-width: 1140px)').addEventListener('change', (e) => e.matches && dialog.open && closeMenu());
}

/**
 * Home: while the big logo in the hero is on screen, the header's logo steps back
 * (html.hero-logo-visible fades it out); it returns once the hero logo scrolls away.
 * Keyboard focus on it always brings it back (CSS :focus-within).
 */
function heroLogo() {
  const big = document.querySelector('.hero__logo');
  if (!big || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  new IntersectionObserver(([entry]) => root.classList.toggle('hero-logo-visible', entry.isIntersecting), {
    rootMargin: '-76px 0px 0px 0px', // the sticky header's height: "visible" means below it
  }).observe(big);
}

export function init() {
  const header = /** @type {HTMLElement | null} */ (document.querySelector('[data-header]'));
  if (!header) return;
  scrollShadow(header);
  heroLogo();
  megaMenus(header);
  mobileMenu(header);
}
