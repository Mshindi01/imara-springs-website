// @ts-check
/**
 * A form screen (schema kind "form", and the head sections of collection screens):
 * sections of fields, each bound to a path in the data. `each` repeats a section's
 * fields for every item of a list (e.g. one paybill per location).
 */
import * as store from '../store.js';
import { h } from '../dom.js';
import { renderFields } from '../form.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  page.root.append(sections(page, page.screen.sections ?? []));
}

/**
 * @param {import('../app.js').Page} page
 * @param {any[]} list
 */
export function sections(page, list) {
  return h(
    'div',
    { class: 's-sections' },
    list.map((section) => {
      const body = [];
      if (section.each) {
        const items = store.get(section.each.path) ?? [];
        body.push(
          h(
            'div',
            { class: 's-each' },
            items.map((/** @type {any} */ item, /** @type {number} */ i) =>
              h('div', { class: 's-each__item' }, h('h3', { class: 's-h3', text: item[section.each.title] ?? `#${i + 1}` }), renderFields(section.fields, item, { ...page.ctx, path: `${section.each.path}.${i}` }))
            )
          )
        );
      } else {
        const obj = section.path ? store.get(section.path) : store.data();
        body.push(renderFields(section.fields, obj, { ...page.ctx, path: section.path ?? '' }));
      }
      return h('section', { class: 's-card' }, h('h2', { class: 's-h2', text: section.title }), section.intro ? h('p', { class: 's-card__intro', text: section.intro }) : null, body);
    })
  );
}
