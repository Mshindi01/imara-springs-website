// @ts-check
/** Recently removed: anything removed in the last 30 days, with Put back. */
import * as store from '../store.js';
import { h, button, clear, when } from '../dom.js';
import { screenById } from '../schema.js';
import { picture } from '../media.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const box = h('div');
  const draw = () => {
    clear(box);
    const list = store.removed();
    if (!list.length) {
      box.append(h('p', { class: 'studio-empty', text: 'Nothing has been removed. When you remove something, it waits here for 30 days.' }));
      return;
    }
    box.append(
      h(
        'ul',
        { class: 's-cards', role: 'list' },
        list.map((r) => {
          const it = r.item;
          const media = it && typeof it === 'object' ? it.media ?? it.image ?? it.photo : null;
          return h(
            'li',
            { class: 's-cardrow' },
            media !== undefined ? picture(media) : null,
            h('div', { class: 's-cardrow__body' }, h('p', { class: 's-cardrow__title', text: r.label }), h('p', { class: 's-cardrow__meta', text: `From ${screenById(r.screen)?.title ?? r.screen} · removed by ${r.by} · ${when(r.at)}` })),
            button('Put it back', {
              small: true,
              iconName: 'undo-2',
              on: () => {
                if (store.isDirty()) store.save('Changes before putting something back', page.screen.id);
                store.restoreRemoved(r.id);
                page.ctx.announce(`“${r.label}” is back where it was.`, /** @type {any} */ ('ok'));
                draw();
              },
            })
          );
        })
      )
    );
  };
  draw();
  page.root.append(box);
}
