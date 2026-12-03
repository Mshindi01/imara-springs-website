// @ts-check
/**
 * Save per section. Each section of a screen (a card) is a "unit": it knows which part of
 * the data it covers, so it can say whether it has changed since it was last saved, mark
 * the fields that changed, and save just its own part (store.commit). "Save all sections"
 * (app.js) saves every unit at once.
 */
import * as store from './store.js';
import { h, icon, button } from './dom.js';
import { validate } from './form.js';

/**
 * @typedef {object} Unit
 * @property {string} label        in plain words, for the message and the activity log
 * @property {() => boolean} changed
 * @property {(next: Record<string, any>) => void} apply   copy this part from data() into next
 * @property {(path: string) => boolean} [fieldChanged]   default: store.isChangedPath
 * @property {() => void} [before]  just before saving (e.g. give a new item its web address)
 * @property {() => void} [after]   just after saving
 */
/** @typedef {Unit & { el: HTMLElement, state: HTMLElement, chip: HTMLElement, save: HTMLButtonElement, savedAt?: string }} LiveUnit */

const same = (/** @type {any} */ a, /** @type {any} */ b) => JSON.stringify(a) === JSON.stringify(b);
const clone = (/** @type {any} */ v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const time = () => new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });

/**
 * A unit for plain data paths (a form section): changed when any path differs from the last
 * saved version; saving copies those paths.
 * @param {string} label @param {string[]} paths
 * @returns {Unit}
 */
export function pathsUnit(label, paths) {
  return {
    label,
    changed: () => paths.some((p) => store.isChangedPath(p)),
    apply: (next) => {
      for (const p of paths) store.set(p, clone(store.get(p)), next);
    },
  };
}

/**
 * A unit for some fields of one item in a list (a collection item's section). The item is
 * found by its key in the saved list, so other unsaved items don't get in the way; a new item
 * is added to the saved list with only this section filled in (the rest as the template).
 * @param {{ label: string, listPath: string, keyName: string, item: any, keys: string[], template?: any }} o
 * @returns {Unit}
 */
export function itemUnit({ label, listPath, keyName, item, keys, template }) {
  const savedItem = (/** @type {Record<string, any>} */ root = store.savedData()) => (store.get(listPath, root) ?? []).find((/** @type {any} */ x) => x?.[keyName] === item[keyName]);
  const work = () => store.get(listPath) ?? [];
  return {
    label,
    changed: () => {
      const s = savedItem();
      return !s || keys.some((k) => !same(store.get(k, item), store.get(k, s)));
    },
    fieldChanged: (path) => {
      const index = work().indexOf(item);
      const prefix = `${listPath}.${index}.`;
      if (index < 0 || !path.startsWith(prefix)) return store.isChangedPath(path);
      const rel = path.slice(prefix.length);
      const s = savedItem() ?? template ?? {};
      return !same(store.get(rel, item), store.get(rel, s));
    },
    apply: (next) => {
      let list = store.get(listPath, next);
      if (!Array.isArray(list)) {
        list = [];
        store.set(listPath, list, next);
      }
      let s = savedItem(next);
      if (!s) {
        s = clone(template ?? {});
        for (const k of [keyName, 'id', 'slug', 'kind']) if (k in item) s[k] = clone(item[k]);
        list.splice(Math.min(work().indexOf(item), list.length), 0, s);
      }
      for (const k of keys) store.set(k, clone(store.get(k, item)), s);
    },
  };
}

/**
 * A unit for one item of a list kept by id (Home sections, media consent…): compares and
 * saves the whole item.
 * @param {string} label @param {() => any} getWork @param {(root: Record<string, any>) => any} getSaved
 * @param {(next: Record<string, any>) => void} apply
 * @returns {Unit}
 */
export function wholeUnit(label, getWork, getSaved, apply) {
  return { label, changed: () => !same(getWork(), getSaved(store.savedData())), apply };
}

/**
 * Give a card its "Changed" marker and a save bar at the bottom, and keep them up to date.
 * @param {import('./app.js').Page} page @param {HTMLElement} card @param {Unit} unit
 * @param {{ word?: string }} [o]  word: what the button saves ("this section", "this photo")
 */
export function savable(page, card, unit, o = {}) {
  const word = o.word ?? 'this section';
  const chip = h('span', { class: 's-changed', hidden: true }, icon('pencil'), 'Changed, not saved yet');
  const heading = card.querySelector(':scope > .s-h2, :scope > .s-h3, :scope > .s-card__headrow, :scope > summary .s-list__name, :scope > details > summary .s-list__name');
  if (heading) heading.after(chip);
  else card.prepend(chip);
  const state = h('p', { class: 's-savebar__state' });
  const save = /** @type {HTMLButtonElement} */ (button(`Save ${word}`, { variant: 'primary', small: true, iconName: 'save', on: () => saveUnits(page, [live]) }));
  const bar = h('div', { class: 's-savebar' }, state, save);
  const body = card.querySelector(':scope > details') ?? card;
  body.append(bar);
  /** @type {LiveUnit} */
  const live = { ...unit, el: card, state, chip, save };
  page.units.push(live);
  page.refresh();
  return live;
}

/** Bring every unit's marker, field marks and button up to date. @param {LiveUnit[]} units */
export function refreshUnits(units) {
  for (let i = units.length - 1; i >= 0; i--) if (!units[i].el.isConnected) units.splice(i, 1);
  for (const u of units) {
    const changed = u.changed();
    u.el.classList.toggle('is-changed', changed);
    u.chip.hidden = !changed;
    u.save.disabled = !changed;
    if (changed) u.savedAt = undefined;
    u.state.textContent = changed ? 'This section has changes that aren’t saved yet.' : u.savedAt ? `Saved at ${u.savedAt}.` : 'No changes.';
    u.state.classList.toggle('is-saved', !changed && Boolean(u.savedAt));
    const isChanged = u.fieldChanged ?? store.isChangedPath;
    u.el.querySelectorAll('[data-path]').forEach((el) => {
      // a field inside a nested unit (none today) or a list item: mark the field itself only
      const p = /** @type {HTMLElement} */ (el).dataset.path ?? '';
      el.classList.toggle('is-changed', isChanged(p));
    });
  }
}

/**
 * Check, then save these units together (one entry in History and the activity log).
 * @param {import('./app.js').Page} page @param {LiveUnit[]} units
 * @returns {boolean} saved
 */
export function saveUnits(page, units) {
  const todo = units.filter((u) => u.el.isConnected && u.changed());
  if (!todo.length) {
    page.ctx.announce('Nothing has changed since you last saved.');
    return true;
  }
  const problems = validate(page.ctx.validators.filter((v) => todo.some((u) => u.el.contains(v.el))));
  page.showProblems(problems);
  if (problems.length) {
    page.ctx.announce(`Not saved yet: ${problems.length === 1 ? 'one thing needs' : `${problems.length} things need`} fixing.`, 'warn');
    return false;
  }
  todo.forEach((u) => u.before?.());
  const label = todo.length === 1 ? `${page.screen.title} › ${todo[0].label}` : `${page.screen.title} › ${todo.map((u) => u.label).join(', ')}`;
  const { ok } = store.commit(label, page.screen.id, (next) => todo.forEach((u) => u.apply(next)));
  const at = time();
  todo.forEach((u) => ((u.savedAt = at), u.after?.()));
  page.refresh();
  const what = todo.length === 1 ? `“${todo[0].label}”` : `${todo.length} sections`;
  if (ok) page.ctx.announce(`Saved ${what} on this device at ${at}.`, 'ok');
  else page.ctx.announce('Saved for now, but this browser won’t keep it after you close the page (storage is off).', 'warn');
  return true;
}
