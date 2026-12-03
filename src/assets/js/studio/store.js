// @ts-check
/**
 * The Studio's data store (Part C1 prototype: nothing is sent to a server).
 *
 *  seed   dist/studio/seed.json: every src/data file as built, the colour tokens, a hash
 *  draft  localStorage "imara-studio-draft": the files this device changed, the removed
 *         items and the history (each saved change keeps the version before it)
 *  work   seed + draft: what the screens edit, in memory, until "Save draft"
 *
 * In C2 the same operations become database calls: save → a revision row per changed item,
 * trash → soft delete, restore → undelete (docs/STUDIO_SPEC.md).
 */

const KEY = 'imara-studio-draft';
const VERSION = 1;
const MAX_HISTORY = 60;
const REMOVED_DAYS = 30;

/** Studio-only data that has no file in src/data yet (users, media consent, past themes). */
const STUDIO_DEFAULT = {
  users: [
    { id: 'u-office', name: 'Church office', email: 'office@example.org', role: 'admin', branch: '', ministry: '' },
    { id: 'u-syokimau', name: 'SyokimauLIFE editor', email: 'syokimau@example.org', role: 'branch', branch: 'syokimau', ministry: '' },
    { id: 'u-clublife', name: 'Club LIFE leader', email: 'clublife@example.org', role: 'ministry', branch: 'imara', ministry: 'club-life' },
    { id: 'u-approver', name: 'Elder (approvals)', email: 'approvals@example.org', role: 'approver', branch: '', ministry: '' },
  ],
  media: {},
  pastThemes: [],
  themeSchedule: { name: '', date: '', accent: '', deep: '', sky: '' },
};

/** @typedef {{ id: string, at: string, by: string, file: string, screen: string, label: string, before: any }} Revision */
/** @typedef {{ id: string, at: string, by: string, path: string, index: number, item: any, label: string, screen: string }} Removed */
/** @typedef {{ v: number, seedHash: string, files: Record<string, any>, removed: Removed[], history: Revision[], user: { name: string, role: string, branch?: string, ministry?: string } | null, savedAt: string }} Draft */

/** @type {{ hash: string, built: string, basePath: string, data: Record<string, any>, tokens: Record<string, string> }} */
let seed;
/** @type {Draft} */
let saved;
/** @type {Record<string, any>} */
let work = {};
/** @type {Removed[]} */
let removedWork = [];
let dirty = false;
let persistent = true;
/** @type {Set<() => void>} */
const listeners = new Set();

const clone = (/** @type {any} */ v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const same = (/** @type {any} */ a, /** @type {any} */ b) => JSON.stringify(a) === JSON.stringify(b);
const uid = () => Math.random().toString(36).slice(2, 10);

/** @returns {Draft} */
function emptyDraft() {
  return { v: VERSION, seedHash: '', files: {}, removed: [], history: [], user: null, savedAt: '' };
}

/** @returns {Draft} */
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyDraft();
    const d = JSON.parse(raw);
    if (d?.v !== VERSION) return emptyDraft();
    const cutoff = Date.now() - REMOVED_DAYS * 864e5;
    d.removed = (d.removed ?? []).filter((/** @type {Removed} */ r) => Date.parse(r.at) > cutoff);
    return { ...emptyDraft(), ...d };
  } catch {
    persistent = false;
    return emptyDraft();
  }
}

/** @returns {boolean} */
function write() {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
      return true;
    } catch (error) {
      // Full: drop the oldest history and try again. No storage at all: keep it in memory.
      if (saved.history.length) saved.history.splice(-Math.max(1, Math.ceil(saved.history.length / 4)));
      else {
        persistent = false;
        return false;
      }
    }
  }
  return false;
}

/** The starting version of a file (the website as built, or the Studio defaults). @param {string} file */
const original = (file) => (file === 'studio' ? STUDIO_DEFAULT : seed.data[file]);

function build() {
  work = clone(seed.data);
  work.studio = clone(STUDIO_DEFAULT);
  for (const [file, value] of Object.entries(saved.files)) work[file] = clone(value);
  removedWork = clone(saved.removed);
}

const emit = () => listeners.forEach((cb) => cb());

/* ───────────── public API ───────────── */

/** Load the seed and this device's draft. @param {string} seedUrl */
export async function init(seedUrl) {
  const res = await fetch(seedUrl, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load the Studio data (${res.status})`);
  seed = await res.json();
  saved = read();
  build();
}

/** Everything the screens edit (mutate it, then call touch()). */
export const data = () => work;
export const tokens = () => seed.tokens;
export const basePath = () => seed.basePath;
export const isDirty = () => dirty;
export const isPersistent = () => persistent;
export const removed = () => removedWork;
export const history = () => saved.history;
export const savedAt = () => saved.savedAt;
/** The website data changed since this draft was made (a newer build). */
export const seedChanged = () => Boolean(saved.seedHash && saved.seedHash !== seed.hash && Object.keys(saved.files).length);

/** @param {() => void} cb */
export const onChange = (cb) => listeners.add(cb);

/** Mark the work as changed (after mutating data()). */
export function touch() {
  dirty = true;
  emit();
}

/**
 * Read a dotted path ("locations.branches.0.give.paybill") from an object (default: all data).
 * @param {string} path @param {any} [root]
 */
export function get(path, root = work) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), root);
}

/**
 * Write a dotted path, creating plain objects on the way.
 * @param {string} path @param {any} value @param {any} [root]
 */
export function set(path, value, root = work) {
  const keys = path.split('.');
  let o = root;
  for (const k of keys.slice(0, -1)) {
    if (o[k] == null || typeof o[k] !== 'object') o[k] = {};
    o = o[k];
  }
  o[keys[keys.length - 1]] = value;
}

/** The signed-in (mock) person. */
export const user = () => saved.user;

/** @param {Draft['user']} u */
export function setUser(u) {
  saved.user = u;
  write();
  emit();
}

const by = () => saved.user?.name || 'Someone';

/**
 * Save the work as the draft. Each changed file keeps its previous version in History.
 * @param {string} label  what was saved, in plain words ("Pillars")
 * @param {string} screen
 * @returns {{ ok: boolean, changed: number }}
 */
export function save(label, screen) {
  let changed = 0;
  const at = new Date().toISOString();
  for (const file of Object.keys(work)) {
    const before = saved.files[file] ?? original(file);
    if (same(work[file], before)) continue;
    changed++;
    saved.history.unshift({ id: uid(), at, by: by(), file, screen, label, before: clone(before) });
    if (same(work[file], original(file))) delete saved.files[file];
    else saved.files[file] = clone(work[file]);
  }
  if (!same(saved.removed, removedWork)) changed ||= 1;
  saved.removed = clone(removedWork);
  saved.history = saved.history.slice(0, MAX_HISTORY);
  saved.seedHash = seed.hash;
  saved.savedAt = at;
  const ok = write();
  dirty = false;
  emit();
  return { ok, changed };
}

/** Throw away unsaved work. */
export function discard() {
  build();
  dirty = false;
  emit();
}

/** Forget everything this device changed (back to the website as built). */
export function reset() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
  saved = emptyDraft();
  build();
  dirty = false;
  emit();
}

/**
 * Move a list item to Recently removed (call after splicing it out of the list).
 * @param {{ path: string, index: number, item: any, label: string, screen: string }} entry
 */
export function trash(entry) {
  removedWork.unshift({ ...clone(entry), id: uid(), at: new Date().toISOString(), by: by() });
  touch();
}

/** Put a removed item back where it was, and save. @param {string} id */
export function restoreRemoved(id) {
  const i = removedWork.findIndex((r) => r.id === id);
  if (i < 0) return false;
  const [entry] = removedWork.splice(i, 1);
  let list = get(entry.path);
  if (!Array.isArray(list)) {
    list = [];
    set(entry.path, list);
  }
  list.splice(Math.min(entry.index, list.length), 0, entry.item);
  dirty = true;
  save(`Put back “${entry.label}”`, entry.screen);
  return true;
}

/** Go back to the version saved before a revision, and save. @param {string} id */
export function restoreRevision(id) {
  const rev = saved.history.find((r) => r.id === id);
  if (!rev) return false;
  work[rev.file] = clone(rev.before);
  dirty = true;
  save(`Went back to the version before “${rev.label}”`, rev.screen);
  return true;
}

/**
 * What changed compared with the website as built: [{ path, before, after }].
 * @param {string[]} files
 */
export function changes(files) {
  /** @type {{ path: string, before: any, after: any }[]} */
  const out = [];
  /** @param {any} a @param {any} b @param {string} path */
  const walk = (a, b, path) => {
    if (out.length > 200 || same(a, b)) return;
    const objA = a && typeof a === 'object';
    const objB = b && typeof b === 'object';
    if (objA && objB && Array.isArray(a) === Array.isArray(b)) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const k of keys) walk(a[k], b[k], path ? `${path}.${k}` : k);
      return;
    }
    out.push({ path, before: a, after: b });
  };
  for (const f of files) walk(original(f), work[f], f);
  return out;
}

/** Files this device has changed (saved). */
export const changedFiles = () => Object.keys(saved.files);
