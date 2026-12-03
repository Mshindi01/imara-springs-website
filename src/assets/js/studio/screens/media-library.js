// @ts-check
/**
 * Photos & media: every picture the website uses (placeholders, photos, YouTube videos and
 * photos added on this device), where each one is used, and the permission we hold for it
 * (who is in it, permission given, children in it). In C2 this is the media table.
 */
import * as store from '../store.js';
import { h, icon, button, clear, nextId } from '../dom.js';
import { picture, describe, allPhotos, addPhoto, fileSize } from '../media.js';
import { friendlyPath } from '../app.js';

/** Media-looking keys in the data. */
const MEDIA_KEYS = new Set(['media', 'image', 'photo', 'heroImage', 'heroMedia', 'photos']);

/** Every media value and the places it is used. @returns {Map<string, string[]>} */
function usage() {
  /** @type {Map<string, string[]>} */
  const map = new Map();
  /** @param {any} v @param {string} path @param {string} key */
  const walk = (v, path, key) => {
    if (v == null) return;
    if (typeof v === 'string') {
      if (MEDIA_KEYS.has(key) || /^studio-photo:/.test(v)) {
        if (!map.has(v)) map.set(v, []);
        map.get(v)?.push(path);
      }
      return;
    }
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}.${i}`, key === 'photos' ? 'photos' : key));
    else if (typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k, k);
  };
  const d = store.data();
  for (const [file, value] of Object.entries(d)) if (!['studio', 'photos'].includes(file)) walk(value, file, '');
  return map;
}

/** @param {import('../app.js').Page} page */
export async function render(page) {
  const studio = store.get('studio');
  const device = await allPhotos();
  const used = usage();
  const values = new Set([...used.keys(), ...device.map((p) => `studio-photo:${p.id}`), ...(store.data().photos?.placeholders ?? []).map((/** @type {any} */ p) => p.id)]);
  const state = { filter: 'all' };
  const grid = h('ul', { class: 's-mediagrid', role: 'list' });

  const draw = () => {
    clear(grid);
    page.ctx.validators.length = 0;
    for (const v of values) {
      const d = describe(v);
      if (state.filter === 'photos' && !['device', 'image'].includes(d.kind)) continue;
      if (state.filter === 'videos' && d.kind !== 'youtube') continue;
      if (state.filter === 'unused' && used.has(v)) continue;
      const c = studio.media[v] ?? { who: '', permission: false, children: false, notes: '' };
      const commit = () => ((studio.media[v] = c), store.touch());
      const dev = device.find((p) => `studio-photo:${p.id}` === v);
      const places = used.get(v) ?? [];
      const id = nextId('m');
      const fieldsBox = h('div', { class: 's-fields' });
      if (d.kind !== 'placeholder' && d.kind !== 'youtube') {
        const who = h('input', { id: `${id}-who`, class: 's-input', type: 'text', value: c.who, maxlength: 120 });
        who.addEventListener('input', () => ((c.who = who.value), commit()));
        const perm = h('input', { id: `${id}-perm`, type: 'checkbox', role: 'switch', class: 's-switch', checked: c.permission });
        perm.addEventListener('change', () => ((c.permission = perm.checked), commit(), draw()));
        const kids = h('input', { id: `${id}-kids`, type: 'checkbox', role: 'switch', class: 's-switch', checked: c.children });
        kids.addEventListener('change', () => ((c.children = kids.checked), commit(), draw()));
        fieldsBox.append(
          h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: `${id}-who`, text: 'Who is in it' }), who),
          h('label', { class: 's-switch-row', for: `${id}-perm` }, perm, h('span', { class: 's-switch-row__text', text: 'Everyone in it agreed to be on the website' })),
          h('label', { class: 's-switch-row', for: `${id}-kids` }, kids, h('span', { class: 's-switch-row__text', text: 'Children are in it (never named; a parent agreed)' }))
        );
      }
      grid.append(
        h(
          'li',
          { class: 's-mediacard' },
          picture(v),
          h(
            'div',
            { class: 's-mediacard__body' },
            h('p', { class: 's-media__label', text: dev ? dev.name : d.label }),
            dev ? h('p', { class: 's-field__help', text: `Original ${fileSize(dev.original.size)} (${dev.original.w}×${dev.original.h}) → ${dev.variants.map((/** @type {any} */ x) => `${x.w}px ${fileSize(x.size)}`).join(' · ')} · ${dev.ratio}` }) : null,
            d.kind === 'placeholder' ? h('p', { class: 's-badge', text: 'Placeholder: replace with a real photo' }) : null,
            d.kind === 'device' || d.kind === 'image' ? h('p', { class: ['s-badge', c.permission ? 's-badge--ok' : 's-badge--warn'], text: c.permission ? 'Permission recorded' : 'No permission recorded' }) : null,
            h('details', { class: 's-mediacard__where' }, h('summary', { text: places.length ? `Used in ${places.length} place${places.length === 1 ? '' : 's'}` : 'Not used yet' }), h('ul', {}, places.map((p) => h('li', { text: friendlyPath(p) })))),
            fieldsBox
          )
        )
      );
    }
  };

  const filterId = nextId('mf');
  const filter = h(
    'select',
    { id: filterId, class: 's-input s-input--short', on: { change: (/** @type {Event} */ e) => ((state.filter = /** @type {HTMLSelectElement} */ (e.target).value), draw()) } },
    [['all', 'Everything'], ['photos', 'Photos'], ['videos', 'YouTube videos'], ['unused', 'Not used anywhere']].map(([v, l]) => h('option', { value: v, text: l }))
  );
  page.root.append(
    h(
      'div',
      { class: 's-toolbar' },
      h('div', { class: 's-filter' }, h('label', { for: filterId, text: 'Show' }), filter),
      button('Add a photo', {
        variant: 'primary',
        iconName: 'upload',
        on: async () => {
          const v = await addPhoto('3:2');
          if (v) {
            page.ctx.announce('Added to the library. Record who is in it below.');
            location.reload();
          }
        },
      })
    ),
    h('p', { class: 's-note' }, icon('info'), 'Photos added here are cropped, made lighter and kept on this device only. Camera details like location are removed.'),
    grid
  );
  draw();
}
