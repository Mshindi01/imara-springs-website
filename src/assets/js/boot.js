// @ts-check
/*
 * Runs (blocking, tiny) in <head> before first paint, so JS-only hidden states
 * (e.g. elements waiting to be revealed) never flash. Without JS this file
 * never runs, the `js` class is never added and all content stays visible.
 * main.js does the real work.
 */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('reduced-motion');
  }
})();
