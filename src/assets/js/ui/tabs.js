// @ts-check
/**
 * tabs.js: upgrades [data-tabs] (all panels visible without JS) to ARIA tabs:
 * automatic activation, ←/→ (wrapping), Home/End, a soft fade + rise on the new panel.
 * A link to a panel's id (/about/#vision) opens that tab, on load and on hashchange.
 */

/** @param {HTMLElement} root */
function setup(root) {
  const list = /** @type {HTMLElement} */ (root.querySelector('[role="tablist"]'));
  const tabs = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll('[role="tab"]')]);
  const panels = tabs.map((t) => /** @type {HTMLElement} */ (document.getElementById(t.getAttribute('aria-controls') ?? '')));
  if (!list || !tabs.length || panels.some((p) => !p)) return;

  list.hidden = false;
  root.classList.add('is-enhanced');
  panels.forEach((p, i) => {
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', tabs[i].id);
    p.tabIndex = 0;
    p.hidden = i !== 0;
  });
  const fromHash = () => panels.findIndex((p) => location.hash.length > 1 && `#${p.id}` === location.hash);

  const activate = (/** @type {number} */ i, focus = false) => {
    tabs.forEach((t, n) => {
      const on = n === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const wasHidden = panels[n].hidden;
      panels[n].hidden = !on;
      if (on && wasHidden) {
        panels[n].classList.remove('is-entering');
        void panels[n].offsetWidth;
        panels[n].classList.add('is-entering');
      }
    });
    if (focus) tabs[i].focus();
  };

  tabs.forEach((t, i) => t.addEventListener('click', () => activate(i)));
  if (fromHash() > 0) activate(fromHash());
  window.addEventListener('hashchange', () => fromHash() >= 0 && activate(fromHash()));
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
    if (i < 0) return;
    const n = tabs.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    activate(to, true);
  });
}

export function init() {
  document.querySelectorAll('[data-tabs]').forEach((el) => setup(/** @type {HTMLElement} */ (el)));
}
