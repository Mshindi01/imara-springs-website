// @ts-check
/**
 * History: every saved change on this device, newest first. "Go back" restores the version
 * from just before that change (and is itself saved as a change, so it can be undone too).
 */
import * as store from '../store.js';
import { h, button, clear, when, confirmDialog } from '../dom.js';
import { screenById } from '../schema.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const box = h('div');
  const draw = () => {
    clear(box);
    const list = store.history();
    if (!list.length) {
      box.append(h('p', { class: 'studio-empty', text: 'Nothing saved yet. Every time you save a draft, the version before it is kept here.' }));
      return;
    }
    box.append(
      h(
        'ol',
        { class: 's-timeline', role: 'list' },
        list.map((r) =>
          h(
            'li',
            {},
            h('div', {}, h('p', { class: 's-cardrow__title', text: r.label }), h('p', { class: 's-cardrow__meta', text: `${screenById(r.screen)?.title ?? r.screen} (${r.file}) · ${r.by} · ${when(r.at)}` })),
            button('Go back to before this', {
              small: true,
              iconName: 'history',
              on: async () => {
                if (!(await confirmDialog('Go back?', `${r.file} goes back to how it was before “${r.label}”. Later changes to it are undone too (they stay in History).`, 'Go back'))) return;
                store.restoreRevision(r.id);
                page.ctx.announce('Done. That version is back.', /** @type {any} */ ('ok'));
                draw();
              },
            })
          )
        )
      )
    );
  };
  draw();
  page.root.append(box);
}
