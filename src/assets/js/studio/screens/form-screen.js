// @ts-check
/**
 * A form screen (schema kind "form", and the head sections of collection screens):
 * sections of fields, each bound to a path in the data. `each` repeats a section's
 * fields for every item of a list (e.g. one paybill per location). Screens with a sketch
 * (sketches.js FORM_SKETCHES) get the slim live preview beside the form. Every section has
 * its own Save button and shows when it has changes that aren't saved yet (units.js).
 */
import * as store from '../store.js';
import { h } from '../dom.js';
import { renderFields } from '../form.js';
import { withPreview } from '../preview.js';
import { FORM_SKETCHES } from '../sketches.js';
import { savable, pathsUnit } from '../units.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const form = sections(page, page.screen.sections ?? []);
  const sketch = FORM_SKETCHES[page.screen.id];
  page.root.append(sketch ? withPreview(form, sketch) : form);
}

/**
 * @param {import('../app.js').Page} page
 * @param {any[]} list
 */
export function sections(page, list) {
  /** @type {[HTMLElement, import('../units.js').Unit][]} */
  const units = [];
  const box = h(
    'div',
    { class: 's-sections' },
    list.map((section) => {
      const join = (/** @type {string} */ base, /** @type {string} */ key) => (base ? `${base}.${key}` : key);
      const paths = section.each
        ? (store.get(section.each.path) ?? []).flatMap((/** @type {any} */ _, /** @type {number} */ i) => section.fields.map((/** @type {any} */ f) => `${section.each.path}.${i}.${f.key}`))
        : section.fields.map((/** @type {any} */ f) => join(section.path ?? '', f.key));
      const body = [];
      if (section.each) {
        const items = store.get(section.each.path) ?? [];
        body.push(
          h(
            'div',
            { class: 's-each' },
            items.map((/** @type {any} */ item, /** @type {number} */ i) =>
              h('div', { class: 's-each__item', 'data-sec': `${section.each.path}.${i}` }, h('h3', { class: 's-h3', text: item[section.each.title] ?? `#${i + 1}` }), renderFields(section.fields, item, { ...page.ctx, path: `${section.each.path}.${i}` }))
            )
          )
        );
      } else {
        const obj = section.path ? store.get(section.path) : store.data();
        body.push(renderFields(section.fields, obj, { ...page.ctx, path: section.path ?? '' }));
      }
      const card = h('section', { class: 's-card', 'data-sec': section.each ? null : section.path ?? '' }, h('h2', { class: 's-h2', text: section.title }), section.intro ? h('p', { class: 's-card__intro', text: section.intro }) : null, body);
      units.push([card, pathsUnit(section.title, paths)]);
      return card;
    })
  );
  // after the cards exist (the save bar goes at the bottom of each)
  units.forEach(([card, unit]) => savable(page, card, unit));
  return box;
}
