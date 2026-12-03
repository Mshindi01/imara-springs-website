// @ts-check
/**
 * Photos & media: every picture the website uses, in plain words.
 *  - At the top: how many placeholders still need a real photo, how many photos have
 *    no permission recorded, and what each kind of picture means.
 *  - Filter buttons (with counts) instead of a menu.
 *  - Each card: what it is, where it's used (each place links to the screen that edits
 *    it), and, for real photos, the permission we hold (who, agreed, children).
 * In C2 this is the media table (STUDIO_SPEC "Notes for C2").
 */
import * as store from '../store.js';
import { h, icon, button, clear, nextId } from '../dom.js';
import { picture, describe, allPhotos, addPhoto, fileSize } from '../media.js';
import { whereTo } from '../links.js';
import { savable, wholeUnit } from '../units.js';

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
  for (const [file, value] of Object.entries(store.data())) if (!['studio', 'photos'].includes(file)) walk(value, file, '');
  return map;
}

/** What a value is, in words. @param {string} kind */
const KIND = /** @type {Record<string, { label: string, badge: string }>} */ ({
  placeholder: { label: 'Placeholder', badge: 's-badge--warn' },
  device: { label: 'Photo (added on this device)', badge: 's-badge--ok' },
  image: { label: 'Photo', badge: 's-badge--ok' },
  youtube: { label: 'YouTube video', badge: '' },
  unknown: { label: 'Picture', badge: '' },
});

/** @param {import('../app.js').Page} page */
export async function render(page) {
  const studio = store.get('studio');
  const device = await allPhotos();
  const used = usage();
  const values = [...new Set([...device.map((p) => `studio-photo:${p.id}`), ...used.keys(), ...(store.data().photos?.placeholders ?? []).map((/** @type {any} */ p) => p.id)])];
  const kindOf = (/** @type {string} */ v) => describe(v).kind;
  const isPhoto = (/** @type {string} */ v) => ['device', 'image'].includes(kindOf(v));
  const hasPermission = (/** @type {string} */ v) => Boolean(studio.media[v]?.permission);

  const FILTERS = /** @type {[string, string, (v: string) => boolean][]} */ ([
    ['all', 'Everything', () => true],
    ['replace', 'Placeholders to replace', (v) => kindOf(v) === 'placeholder' && used.has(v)],
    ['permission', 'Photos without permission', (v) => isPhoto(v) && !hasPermission(v)],
    ['photos', 'Photos', isPhoto],
    ['videos', 'YouTube videos', (v) => kindOf(v) === 'youtube'],
    ['unused', 'Not used anywhere', (v) => !used.has(v)],
  ]);
  let filter = 'all';
  const grid = h('ul', { class: 's-mediagrid', role: 'list' });
  const bar = h('div', { class: 's-filters', role: 'group', 'aria-label': 'Show' });
  const summary = h('div', { class: 's-media-summary' });

  const drawSummary = () => {
    const n = (/** @type {string} */ id) => values.filter(FILTERS.find((f) => f[0] === id)?.[2] ?? (() => false)).length;
    clear(summary).append(
      h('p', { class: 's-stat' }, h('b', { text: String(n('replace')) }), h('span', { text: 'placeholders still need a real photo' })),
      h('p', { class: 's-stat' }, h('b', { text: String(n('permission')) }), h('span', { text: 'photos have no permission recorded' })),
      h('p', { class: 's-stat' }, h('b', { text: String(n('photos')) }), h('span', { text: 'real photos' })),
      h('p', { class: 's-stat' }, h('b', { text: String(n('videos')) }), h('span', { text: 'YouTube videos' }))
    );
    clear(bar).append(
      ...FILTERS.map(([id, label, test]) =>
        h('button', { type: 'button', class: 's-filterbtn', 'aria-pressed': String(filter === id), on: { click: () => ((filter = id), drawSummary(), draw()) } }, label, h('span', { class: 's-filterbtn__n', text: String(values.filter(test).length) }))
      )
    );
  };

  const draw = () => {
    clear(grid);
    page.ctx.validators.length = 0;
    const test = FILTERS.find((f) => f[0] === filter)?.[2] ?? (() => true);
    const shown = values.filter(test);
    if (!shown.length) grid.append(h('li', { class: 'studio-empty', text: 'Nothing here.' }));
    for (const v of shown) {
      const d = describe(v);
      const kind = KIND[d.kind] ?? KIND.unknown;
      const dev = device.find((p) => `studio-photo:${p.id}` === v);
      const places = used.get(v) ?? [];
      const c = studio.media[v] ?? { who: '', permission: false, children: false, notes: '' };
      const commit = () => ((studio.media[v] = c), store.touch());
      const id = nextId('m');

      /** @type {any} */
      let permission;
      if (isPhoto(v)) {
        const who = h('input', { id: `${id}-who`, class: 's-input', type: 'text', value: c.who, maxlength: 120, placeholder: 'e.g. the worship team, or "a crowd, no faces close up"' });
        who.addEventListener('input', () => ((c.who = who.value), commit()));
        const perm = h('input', { id: `${id}-perm`, type: 'checkbox', role: 'switch', class: 's-switch', checked: c.permission });
        perm.addEventListener('change', () => ((c.permission = perm.checked), commit(), drawSummary(), draw()));
        const kids = h('input', { id: `${id}-kids`, type: 'checkbox', role: 'switch', class: 's-switch', checked: c.children });
        kids.addEventListener('change', () => ((c.children = kids.checked), commit(), draw()));
        permission = h(
          'fieldset',
          { class: 's-perm' },
          h('legend', { class: 's-field__label', text: 'Permission' }),
          h('p', { class: 's-field__help', text: 'Everyone who can be recognised must agree before a photo is used. Children are never named.' }),
          h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: `${id}-who`, text: 'Who is in it' }), who),
          h('label', { class: 's-switch-row', for: `${id}-perm` }, perm, h('span', { class: 's-switch-row__text', text: 'Everyone in it agreed to be on the website' })),
          h('label', { class: 's-switch-row', for: `${id}-kids` }, kids, h('span', { class: 's-switch-row__text', text: 'Children are in it (a parent agreed)' }))
        );
      } else if (d.kind === 'placeholder') {
        permission = h('p', { class: 's-note' }, icon('info'), 'A drawing that stands in for a real photo. To replace it, open a place where it’s used and choose "Add a photo".');
      } else if (d.kind === 'youtube') {
        permission = h('p', { class: 's-note' }, icon('info'), 'A video from the church’s YouTube channel. The website shows our own copy of its picture and plays it only when someone taps play.');
      }

      grid.append(
        h(
          'li',
          { class: 's-mediacard' },
          picture(v),
          h(
            'div',
            { class: 's-mediacard__body' },
            h('div', { class: 's-row' }, h('span', { class: ['s-badge', kind.badge], text: kind.label }), isPhoto(v) ? h('span', { class: ['s-badge', c.permission ? 's-badge--ok' : 's-badge--bad'], text: c.permission ? 'Permission recorded' : 'No permission yet' }) : null),
            h('p', { class: 's-media__label', text: dev ? dev.name : d.kind === 'placeholder' ? d.label.replace(/^Placeholder: /, '') : d.label }),
            dev ? h('p', { class: 's-field__help', text: `Made lighter: ${fileSize(dev.original.size)} → ${dev.variants.map((/** @type {any} */ x) => `${x.w}px ${fileSize(x.size)}`).join(', ')}` }) : null,
            h('p', { class: 's-mediacard__where-title', text: places.length ? `Used in ${places.length} place${places.length === 1 ? '' : 's'}:` : 'Not used anywhere yet.' }),
            places.length
              ? h(
                  'ul',
                  { class: 's-mediacard__where', role: 'list' },
                  places.slice(0, 6).map((p) => {
                    const w = whereTo(p);
                    return h('li', {}, w.href ? h('a', { href: page.href(w.href) }, icon('pencil'), w.label) : h('span', { text: w.label }));
                  }),
                  places.length > 6 ? h('li', { class: 's-field__help', text: `and ${places.length - 6} more` }) : null
                )
              : null,
            permission
          )
        )
      );
      if (isPhoto(v)) {
        const body = /** @type {HTMLElement} */ (grid.lastElementChild?.querySelector('.s-mediacard__body'));
        savable(page, body, wholeUnit('Photo permission', () => studio.media[v], (root) => root.studio?.media?.[v], (next) => {
          next.studio.media ??= {};
          next.studio.media[v] = JSON.parse(JSON.stringify(studio.media[v] ?? null));
        }), { word: 'this photo' });
      }
    }
  };

  page.root.append(
    h(
      'section',
      { class: 's-card s-media-head' },
      summary,
      h(
        'dl',
        { class: 's-legend' },
        h('div', {}, h('dt', {}, h('span', { class: 's-badge s-badge--warn', text: 'Placeholder' })), h('dd', { text: 'A drawing until the church sends real photos.' })),
        h('div', {}, h('dt', {}, h('span', { class: 's-badge s-badge--ok', text: 'Photo' })), h('dd', { text: 'A real photo. Needs permission from everyone in it.' })),
        h('div', {}, h('dt', {}, h('span', { class: 's-badge', text: 'YouTube video' })), h('dd', { text: 'Plays only when someone taps it.' }))
      ),
      h(
        'div',
        { class: 's-row' },
        button('Add a photo to the library', {
          variant: 'primary',
          iconName: 'upload',
          on: async () => {
            const v = await addPhoto('3:2');
            if (v) location.reload();
          },
        }),
        h('p', { class: 's-field__help', text: 'Photos are cropped, made lighter and stripped of camera details (like location). In this practice version they stay on this device.' })
      )
    ),
    bar,
    grid
  );
  drawSummary();
  draw();
}
