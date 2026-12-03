// @ts-check
/**
 * The Studio's data store (Part C1 prototype: nothing is sent to a server).
 *
 *  seed   dist/studio/seed.json: every src/data file as built, the colour tokens, a hash
 *  draft  localStorage "imara-studio-draft": the files this device changed, the removed
 *         items and the history (each saved change keeps the version before it)
 *  view   seed + draft: the last saved version (what each section compares itself with)
 *  work   a copy of view that the screens edit, in memory, until a section is saved
 *
 * Each section of a screen saves on its own (commit() with just its part); "Save all
 * sections" saves everything (save()). Removing and reordering list items save at once.
 *
 * In C2 the same operations become database calls: save → a revision row per changed item,
 * trash → soft delete, restore → undelete (docs/STUDIO_SPEC.md).
 */

const KEY = 'imara-studio-draft';
const VERSION = 1;
const MAX_HISTORY = 60;
const MAX_LOG = 300;
const REMOVED_DAYS = 30;

/** Studio-only data that has no file in src/data yet (users, media consent). */
const STUDIO_DEFAULT = {
  users: [
    { id: 'u-office', name: 'Church office', email: 'office@example.org', role: 'church', branch: '' },
    { id: 'u-imara', name: 'ImaraLIFE editor', email: 'imara@example.org', role: 'branch', branch: 'imara' },
    { id: 'u-syokimau', name: 'SyokimauLIFE editor', email: 'syokimau@example.org', role: 'branch', branch: 'syokimau' },
  ],
  media: {},
};

/** @typedef {{ id: string, at: string, by: string, file: string, screen: string, label: string, before: any }} Revision */
/** @typedef {{ id: string, at: string, by: string, path: string, index: number, item: any, label: string, screen: string }} Removed */
/** @typedef {{ id: string, at: string, by: string, role: string, branch: string, action: string, screen: string, label: string, paths: string[] }} Activity */
/** @typedef {{ v: number, seedHash: string, files: Record<string, any>, removed: Removed[], history: Revision[], log: Activity[], user: { name: string, role: string, branch?: string } | null, savedAt: string }} Draft */

/** @type {{ hash: string, built: string, basePath: string, data: Record<string, any>, tokens: Record<string, string> }} */
let seed;
/** @type {Draft} */
let saved;
/** @type {Record<string, any>} */
let work = {};
/** @type {Record<string, any>} the last saved version of every file */
let view = {};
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
  return { v: VERSION, seedHash: '', files: {}, removed: [], history: [], log: [], user: null, savedAt: '' };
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
      else if (saved.log.length > 50) saved.log.splice(-Math.ceil(saved.log.length / 4));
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
  view = clone(seed.data);
  view.studio = clone(STUDIO_DEFAULT);
  for (const [file, value] of Object.entries(saved.files)) view[file] = clone(value);
  work = clone(view);
  removedWork = clone(saved.removed);
}

const recompute = () => (dirty = Object.keys(work).some((f) => !same(work[f], view[f])));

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
/** The last saved version of everything (read only). */
export const savedData = () => view;
/** Has this path changed since it was last saved? @param {string} path */
export const isChangedPath = (path) => !same(get(path), get(path, view));
export const isPersistent = () => persistent;
export const removed = () => removedWork;
export const history = () => saved.history;
/** Who did what, when (newest first). */
export const activity = () => saved.log;

/**
 * Add a line to the activity log (written straight away; the log is never undone).
 * @param {string} action  signed in · saved · removed · put back · went back · cleared
 * @param {string} label  in plain words
 * @param {string} screen
 * @param {string[]} [paths]  the data that changed
 */
export function logActivity(action, label, screen, paths = []) {
  const u = saved.user;
  saved.log.unshift({ id: uid(), at: new Date().toISOString(), by: u?.name || 'Someone', role: u?.role ?? '', branch: u?.branch ?? '', action, screen, label, paths: paths.slice(0, 12) });
  saved.log = saved.log.slice(0, MAX_LOG);
  write();
}
export const savedAt = () => saved.savedAt;
/** The website data changed since this draft was made (a newer build). */
export const seedChanged = () => Boolean(saved.seedHash && saved.seedHash !== seed.hash && Object.keys(saved.files).length);

/** @param {() => void} cb */
export const onChange = (cb) => listeners.add(cb);

/** Mark the work as changed (after mutating data()). */
export function touch() {
  recompute();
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
  if (u) logActivity('signed in', `Signed in as ${u.role === 'branch' ? 'Branch editor' : 'Church editor'}`, 'signin');
  else write();
  emit();
}

const by = () => saved.user?.name || 'Someone';

/**
 * Save part of the work: `apply` copies what is being saved from data() into `next` (a copy
 * of the last saved version). Each file that changes keeps its previous version in History.
 * @param {string} label  what was saved, in plain words ("Locations › ImaraLIFE › Sunday services")
 * @param {string} screen
 * @param {(next: Record<string, any>) => void} apply
 * @param {string} [action]  saved · removed · moved · put back · went back
 * @returns {{ ok: boolean, changed: number }}
 */
export function commit(label, screen, apply, action = 'saved') {
  const next = clone(view);
  apply(next);
  let changed = 0;
  const at = new Date().toISOString();
  /** @type {string[]} */
  const paths = [];
  for (const file of Object.keys(next)) {
    const before = view[file];
    if (same(next[file], before)) continue;
    changed++;
    paths.push(...diffPaths(before, next[file], file));
    saved.history.unshift({ id: uid(), at, by: by(), file, screen, label, before: clone(before) });
    if (same(next[file], original(file))) delete saved.files[file];
    else saved.files[file] = clone(next[file]);
  }
  view = next;
  if (!same(saved.removed, removedWork)) changed ||= 1;
  const known = new Set(saved.removed.map((r) => r.id));
  const newlyRemoved = removedWork.filter((r) => !known.has(r.id));
  saved.removed = clone(removedWork);
  saved.history = saved.history.slice(0, MAX_HISTORY);
  saved.seedHash = seed.hash;
  saved.savedAt = at;
  const who = { by: by(), role: saved.user?.role ?? '', branch: saved.user?.branch ?? '' };
  if (changed) saved.log.unshift({ id: uid(), at, ...who, action, screen, label, paths: paths.slice(0, 12) });
  if (action !== 'removed') for (const r of newlyRemoved) saved.log.unshift({ id: uid(), at, ...who, action: 'removed', screen: r.screen, label: `Removed “${r.label}”`, paths: [r.path] });
  saved.log = saved.log.slice(0, MAX_LOG);
  const ok = write();
  recompute();
  emit();
  return { ok, changed };
}

/**
 * Save everything that changed ("Save all sections").
 * @param {string} label @param {string} screen @param {string} [action]
 */
export function save(label, screen, action = 'saved') {
  return commit(label, screen, (next) => {
    for (const file of Object.keys(work)) next[file] = clone(work[file]);
  }, action);
}

/** Throw away unsaved work. */
export function discard() {
  work = clone(view);
  removedWork = clone(saved.removed);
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
  /** @param {Record<string, any>} root */
  const putBack = (root) => {
    let list = get(entry.path, root);
    if (!Array.isArray(list)) {
      list = [];
      set(entry.path, list, root);
    }
    list.splice(Math.min(entry.index, list.length), 0, clone(entry.item));
  };
  putBack(work);
  commit(`Put back “${entry.label}”`, entry.screen, putBack, 'put back');
  return true;
}

/** Go back to the version saved before a revision, and save. @param {string} id */
export function restoreRevision(id) {
  const rev = saved.history.find((r) => r.id === id);
  if (!rev) return false;
  work[rev.file] = clone(rev.before);
  commit(`Went back to the version before “${rev.label}”`, rev.screen, (next) => (next[rev.file] = clone(rev.before)), 'went back');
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

/** The leaf paths that differ between two versions of a file (for the activity log). @param {any} a @param {any} b @param {string} base */
function diffPaths(a, b, base) {
  /** @type {string[]} */
  const out = [];
  /** @param {any} x @param {any} y @param {string} p */
  const walk = (x, y, p) => {
    if (out.length >= 12 || same(x, y)) return;
    if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) {
      // a list that changed length: name the list, not every shifted item
      if (Array.isArray(x) && x.length !== y.length) return void out.push(p);
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], `${p}.${k}`);
      return;
    }
    out.push(p);
  };
  walk(a, b, base);
  return out;
}

/** Files this device has changed (saved). */
export const changedFiles = () => Object.keys(saved.files);
