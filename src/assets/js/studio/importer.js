// @ts-check
/**
 * Import events from Excel (.xlsx) or CSV, without any library:
 *  1. choose a file (or download the template),
 *  2. match its columns to our fields (guessed from the headings),
 *  3. review every row: problems and duplicates are flagged, rows can be edited,
 *     then added one by one or all at once.
 * .xlsx files are zip archives: we unpack them with the browser's own
 * DecompressionStream('deflate-raw') and read the first sheet's XML.
 */
import * as store from './store.js';
import { h, icon, button, clear, modal, nextId } from './dom.js';
import { optionsFrom, slugify } from './form.js';

/* ───────────── reading files ───────────── */

/** RFC 4180 CSV (quotes, doubled quotes, commas and new lines inside quotes). @param {string} text */
export function parseCsv(text) {
  /** @type {string[][]} */
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) {
      if (c === '"' && t[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === ';' || c === '\t') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/** The first sheet of an .xlsx file as rows of cells. @param {ArrayBuffer} buf */
export async function parseXlsx(buf) {
  const u8 = new Uint8Array(buf);
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('This isn’t an Excel file we can read. Try "Save as CSV" in Excel.');
  /** @type {Map<string, { method: number, size: number, local: number }>} */
  const files = new Map();
  let p = dv.getUint32(eocd + 16, true);
  const count = dv.getUint16(eocd + 10, true);
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const nameLen = dv.getUint16(p + 28, true);
    files.set(dec.decode(u8.subarray(p + 46, p + 46 + nameLen)), { method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), local: dv.getUint32(p + 42, true) });
    p += 46 + nameLen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  /** @param {string} name */
  const read = async (name) => {
    const f = files.get(name);
    if (!f) return null;
    const start = f.local + 30 + dv.getUint16(f.local + 26, true) + dv.getUint16(f.local + 28, true);
    const data = u8.slice(start, start + f.size);
    if (f.method === 0) return dec.decode(data);
    if (f.method !== 8 || typeof DecompressionStream === 'undefined') throw new Error('This browser can’t open Excel files. Save the file as CSV and try again.');
    const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    return dec.decode(out);
  };
  const xml = (/** @type {string} */ s) => new DOMParser().parseFromString(s, 'application/xml');
  const sharedXml = await read('xl/sharedStrings.xml');
  const shared = sharedXml ? [...xml(sharedXml).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
  const sheetName = files.has('xl/worksheets/sheet1.xml') ? 'xl/worksheets/sheet1.xml' : [...files.keys()].find((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));
  const sheetXml = sheetName ? await read(sheetName) : null;
  if (!sheetXml) throw new Error('The Excel file has no sheet we can read.');
  /** @type {(string | number)[][]} */
  const rows = [];
  for (const r of xml(sheetXml).getElementsByTagName('row')) {
    /** @type {(string | number)[]} */
    const row = [];
    for (const c of r.getElementsByTagName('c')) {
      const ref = c.getAttribute('r') ?? '';
      const letters = ref.replace(/\d+/g, '');
      const col = [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
      const type = c.getAttribute('t');
      const v = c.getElementsByTagName('v')[0]?.textContent ?? '';
      const value = type === 's' ? shared[Number(v)] ?? '' : type === 'inlineStr' ? [...c.getElementsByTagName('t')].map((t) => t.textContent).join('') : type === 'str' || type === 'b' ? v : v === '' ? '' : Number(v);
      row[col >= 0 ? col : row.length] = value;
    }
    rows.push([...row].map((x) => x ?? ''));
  }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
}

/* ───────────── understanding the values ───────────── */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');

/** → "YYYY-MM-DD" or null. Accepts 2027-01-09, 09/01/2027 (day first), 9 Jan 2027, Excel serial numbers. @param {any} v */
export function toDate(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Math.round((v - 25569) * 864e5));
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }
  const s = String(v ?? '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) return `${m[3].length === 2 ? `20${m[3]}` : m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  m = s.match(/^(\d{1,2})\s+([a-z]{3})[a-z]*\.?\s+(\d{4})$/i);
  if (m && MONTHS.includes(m[2].toLowerCase())) return `${m[3]}-${pad(MONTHS.indexOf(m[2].toLowerCase()) + 1)}-${pad(+m[1])}`;
  return null;
}

/** → "HH:MM" or null. Accepts 10:00, 9am, 2:30 pm, Excel fractions of a day. @param {any} v */
export function toTime(v) {
  if (typeof v === 'number' && v >= 0 && v < 1) {
    const mins = Math.round(v * 1440);
    return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
  }
  const s = String(v ?? '').trim().toLowerCase();
  if (!s) return null;
  const m = s.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let hr = Number(m[1]);
  if (m[3] === 'pm' && hr < 12) hr += 12;
  if (m[3] === 'am' && hr === 12) hr = 0;
  return hr < 24 ? `${pad(hr)}:${m[2] ?? '00'}` : null;
}

/** @param {string} v @param {{ value: string, label: string }[]} options */
const match = (v, options) => {
  const s = String(v ?? '').trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return '';
  return options.find((o) => o.value.toLowerCase() === s || o.label.toLowerCase().replace(/\s+/g, '') === s || o.label.toLowerCase().replace(/life$/, '').replace(/\s+/g, '') === s)?.value ?? null;
};

/* ───────────── the importer ───────────── */

const TARGETS = [
  { key: 'title', label: 'Event name', needed: true, guess: ['title', 'event', 'name', 'event name'] },
  { key: 'date', label: 'Date', needed: true, guess: ['date', 'day', 'start date'] },
  { key: 'start', label: 'Start time', guess: ['start', 'start time', 'time', 'from'] },
  { key: 'end', label: 'End time', guess: ['end', 'end time', 'to', 'until'] },
  { key: 'branch', label: 'Location', guess: ['location', 'branch', 'church', 'campus'] },
  { key: 'ministry', label: 'Ministry', guess: ['ministry', 'group', 'community'] },
  { key: 'venue', label: 'Venue', guess: ['venue', 'place', 'where'] },
  { key: 'summary', label: 'Summary', guess: ['summary', 'description', 'details', 'notes'] },
];

const TEMPLATE = 'Event name,Date,Start time,End time,Location,Ministry,Venue,Summary\r\nYouth fun day,2027-02-13,10:00,13:00,ImaraLIFE,Club LIFE,Church grounds,Games and food for teens\r\nCouples dinner,27/02/2027,6:30 pm,9:00 pm,All locations,Boma Community,,An evening for couples\r\n';

/**
 * @param {import('./app.js').Page} page
 * @param {{ path: string }} group
 * @param {() => void} done
 */
export function openImporter(page, group, done) {
  const m = modal('Import events from Excel or CSV', { wide: true, onClose: done });
  const fileId = nextId('imp');
  /** @type {(string | number)[][]} */
  let rows = [];
  /** @type {Record<string, number>} */
  const map = {};

  const step1 = () => {
    clear(m.body);
    const input = h('input', { id: fileId, type: 'file', accept: '.csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', class: 's-file' });
    const err = h('p', { class: 's-field__error', hidden: true, role: 'alert' });
    input.addEventListener('change', async () => {
      const f = input.files?.[0];
      if (!f) return;
      try {
        rows = /\.xlsx$/i.test(f.name) ? await parseXlsx(await f.arrayBuffer()) : parseCsv(await f.text());
        if (rows.length < 2) throw new Error('The file needs a heading row and at least one event.');
        step2();
      } catch (e) {
        err.textContent = /** @type {Error} */ (e).message;
        err.hidden = false;
      }
    });
    const tpl = h('a', { class: 's-btn s-btn--outline', download: 'events-template.csv', href: URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' })) }, icon('download'), 'Download the template');
    m.body.append(
      h('ol', { class: 's-steps' }, h('li', { class: 'is-current', text: 'Choose the file' }), h('li', { text: 'Match the columns' }), h('li', { text: 'Check and add' })),
      h('p', { text: 'Use our template, or any sheet with a heading row: one event per row. Excel files (.xlsx) and CSV both work.' }),
      h('div', { class: 's-row' }, tpl, h('label', { class: 's-btn s-btn--primary', for: fileId }, icon('upload'), 'Choose a file'), input),
      err
    );
  };

  const step2 = () => {
    clear(m.body);
    const heads = rows[0].map((x) => String(x).trim());
    for (const t of TARGETS) {
      const i = heads.findIndex((hd) => t.guess.includes(hd.toLowerCase()));
      map[t.key] = i;
    }
    const err = h('p', { class: 's-field__error', hidden: true, role: 'alert' });
    m.body.append(
      h('ol', { class: 's-steps' }, h('li', { text: 'Choose the file' }), h('li', { class: 'is-current', text: 'Match the columns' }), h('li', { text: 'Check and add' })),
      h('p', { text: `We found ${rows.length - 1} row${rows.length === 2 ? '' : 's'}. Check which column holds what (we guessed from the headings).` }),
      h(
        'div',
        { class: 's-map' },
        TARGETS.map((t) => {
          const id = nextId('map');
          const sel = h('select', { id, class: 's-input s-input--short' }, h('option', { value: '-1', text: '(not in the file)' }), heads.map((hd, i) => h('option', { value: String(i), text: hd || `Column ${i + 1}` })));
          sel.value = String(map[t.key]);
          sel.addEventListener('change', () => (map[t.key] = Number(sel.value)));
          return h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: id }, t.label, t.needed ? h('span', { class: 's-field__req', text: ' (needed)' }) : null), sel);
        })
      ),
      err,
      h(
        'div',
        { class: 's-row s-row--end' },
        button('Back', { on: step1 }),
        button('Next: check the rows', {
          variant: 'primary',
          on: () => {
            if (map.title < 0 || map.date < 0) {
              err.textContent = 'Choose the columns for the event name and the date.';
              err.hidden = false;
              return;
            }
            step3();
          },
        })
      )
    );
  };

  const step3 = () => {
    const branches = optionsFrom('branchesAll');
    const ministries = optionsFrom('ministryKinds');
    const ministryNames = optionsFrom('ministries');
    const cell = (/** @type {(string|number)[]} */ r, /** @type {string} */ k) => (map[k] >= 0 ? r[map[k]] ?? '' : '');
    const drafts = rows.slice(1).map((r) => {
      const ministryText = String(cell(r, 'ministry'));
      const byName = ministryNames.find((o) => o.label.toLowerCase() === ministryText.trim().toLowerCase());
      const kind = byName ? store.data().ministries.ministries.find((/** @type {any} */ x) => x.slug === byName.value)?.kind : match(ministryText, ministries);
      return {
        title: String(cell(r, 'title')).trim(),
        date: toDate(cell(r, 'date')) ?? String(cell(r, 'date')),
        start: toTime(cell(r, 'start')) ?? '',
        end: toTime(cell(r, 'end')) ?? '',
        branch: match(String(cell(r, 'branch')), branches) ?? String(cell(r, 'branch')),
        ministry: kind ?? '',
        venue: String(cell(r, 'venue')).trim(),
        summary: String(cell(r, 'summary')).trim(),
        added: false,
      };
    });
    const existing = () => store.get(group.path) ?? [];

    /** @param {any} d @param {number} i @returns {{ errors: string[], warnings: string[] }} */
    const check = (d, i) => {
      const errors = [];
      const warnings = [];
      if (!d.title) errors.push('No event name');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) errors.push('Date not understood');
      if (d.branch && !branches.some((b) => b.value === d.branch)) errors.push(`Unknown location "${d.branch}"`);
      const same = (/** @type {any} */ e) => String(e.title).trim().toLowerCase() === d.title.toLowerCase() && String(e.start ?? e.date).slice(0, 10) === d.date;
      if (existing().some(same) && !d.added) warnings.push('Already on the calendar');
      if (drafts.slice(0, i).some((x) => x.title.toLowerCase() === d.title.toLowerCase() && x.date === d.date)) warnings.push('Twice in this file');
      if (/^\d{4}-\d{2}-\d{2}$/.test(d.date) && Date.parse(d.date) < Date.now() - 864e5) warnings.push('In the past');
      if (d.end && d.start && d.end <= d.start) errors.push('Ends before it starts');
      return { errors, warnings };
    };

    /** @param {any} d */
    const add = (d) => {
      const date = d.date;
      const ev = {
        id: `${slugify(d.title).slice(0, 40)}-${date}`,
        featured: false,
        type: d.ministry ? 'ministry' : d.branch && d.branch !== 'all' ? 'branch' : 'church',
        title: d.title,
        summary: d.summary,
        start: `${date}T${d.start || '00:00'}:00+03:00`,
        end: d.end ? `${date}T${d.end}:00+03:00` : '',
        branch: d.branch || 'all',
        ministry: d.ministry || null,
        venue: d.venue,
        media: null,
      };
      existing().push(ev);
      d.added = true;
      return ev;
    };
    /** Imported events are saved straight away. @param {any[]} evs */
    const saveAdded = (evs) =>
      store.commit(`Imported ${evs.length === 1 ? `“${evs[0].title}”` : `${evs.length} events`} from a file`, page.screen.id, (next) => {
        const list = store.get(group.path, next) ?? [];
        evs.forEach((e) => list.push(JSON.parse(JSON.stringify(e))));
      });

    const draw = () => {
      clear(m.body);
      const results = drafts.map((d, i) => check(d, i));
      // "Add all" skips possible duplicates; those can still be added one by one
      const isDuplicate = (/** @type {string[]} */ w) => w.some((x) => x === 'Already on the calendar' || x === 'Twice in this file');
      const ready = drafts.filter((d, i) => !d.added && !results[i].errors.length && !isDuplicate(results[i].warnings));
      const tbody = h('tbody');
      drafts.forEach((d, i) => {
        const r = results[i];
        /** @param {string} k @param {string} label @param {string} [type] */
        const input = (k, label, type = 'text') => {
          const el = h('input', { class: 's-input s-input--cell', type, value: d[/** @type {keyof typeof d} */ (k)], 'aria-label': `${label}, row ${i + 1}`, disabled: d.added });
          el.addEventListener('change', () => {
            /** @type {any} */ (d)[k] = el.value;
            draw();
          });
          return el;
        };
        const sel = h('select', { class: 's-input s-input--cell', 'aria-label': `Location, row ${i + 1}`, disabled: d.added }, branches.map((b) => h('option', { value: b.value, text: b.label })));
        if (!branches.some((b) => b.value === d.branch)) sel.prepend(h('option', { value: d.branch, text: d.branch || 'All locations' }));
        sel.value = d.branch || 'all';
        sel.addEventListener('change', () => ((d.branch = sel.value), draw()));
        tbody.append(
          h(
            'tr',
            { class: d.added ? 'is-added' : r.errors.length ? 'is-error' : r.warnings.length ? 'is-warn' : 'is-ok' },
            h('td', {}, input('title', 'Event name')),
            h('td', {}, input('date', 'Date', 'date')),
            h('td', {}, input('start', 'Start time', 'time')),
            h('td', {}, sel),
            h('td', { class: 's-imp__status' }, d.added ? h('span', { class: 's-badge s-badge--ok', text: 'Added' }) : [...r.errors.map((e) => h('span', { class: 's-badge s-badge--bad', text: e })), ...r.warnings.map((w) => h('span', { class: 's-badge s-badge--warn', text: w })), !r.errors.length && !r.warnings.length ? h('span', { class: 's-badge s-badge--ok', text: 'Ready' }) : null]),
            h('td', {}, d.added || r.errors.length ? null : button('Add', { small: true, on: () => (saveAdded([add(d)]), draw(), page.ctx.announce(`Added "${d.title}" and saved.`, 'ok')) }))
          )
        );
      });
      m.body.append(
        h('ol', { class: 's-steps' }, h('li', { text: 'Choose the file' }), h('li', { text: 'Match the columns' }), h('li', { class: 'is-current', text: 'Check and add' })),
        h('p', { text: 'Fix anything in red right here. Yellow means "check this": possible duplicates are left out of "Add all", but you can still add them one by one.' }),
        h('div', { class: 's-tablewrap', tabindex: '0', role: 'region', 'aria-label': 'Rows from the file' }, h('table', { class: 's-table s-imp' }, h('thead', {}, h('tr', {}, ['Event name', 'Date', 'Starts', 'Location', 'Check', ''].map((t) => h('th', { scope: 'col', text: t })))), tbody)),
        h(
          'div',
          { class: 's-row s-row--end' },
          button('Back', { on: step2 }),
          button(`Add all ready events (${ready.length})`, {
            variant: 'primary',
            attrs: { disabled: !ready.length },
            on: () => {
              saveAdded(ready.map(add));
              page.ctx.announce(`Added ${ready.length} event${ready.length === 1 ? '' : 's'} and saved.`, 'ok');
              draw();
            },
          }),
          button('Done', { on: () => m.close() })
        )
      );
    };
    draw();
  };

  step1();
}
