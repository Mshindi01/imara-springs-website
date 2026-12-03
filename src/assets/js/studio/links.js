// @ts-check
/**
 * From a data path to the Studio screen (and item) that edits it, in plain words:
 *   "locations.branches.1.teams.0.photo" → { label: "Locations › SyokimauLIFE", href: "/studio/locations/#edit=0:syokimau" }
 * Used by Photos & media ("where it's used") and the dashboard.
 */
import * as store from './store.js';
import { screenById, HOME_SECTION_NAMES } from './schema.js';

/** Collections: path prefix → [screen, group index, key]. */
const COLLECTIONS = /** @type {[string, string, number, string][]} */ ([
  ['locations.branches', 'locations', 0, 'slug'],
  ['pillars.pillars', 'pillars', 0, 'slug'],
  ['about.history.milestones', 'history', 0, 'id'],
  ['announcements.announcements', 'posts', 0, 'id'],
  ['posts.posts', 'posts', 1, 'id'],
  ['events.events', 'events', 0, 'id'],
  ['ministries.ministries', 'ministries', 0, 'slug'],
  ['people.leadPastors', 'people', 0, 'id'],
  ['people.foundingPastors', 'people', 1, 'id'],
  ['people.elders', 'people', 2, 'id'],
  ['people.executivePastors', 'people', 3, 'id'],
  ['stories.stories', 'stories', 0, 'slug'],
  ['resources.resources', 'resources', 0, 'id'],
]);

/** Whole files edited by one form screen. */
const FILES = /** @type {Record<string, string>} */ ({ home: 'home', about: 'about', give: 'giving', site: 'settings', cookies: 'settings', imnew: 'imnew', sermons: 'sermons', privacy: 'privacy' });

/** Pages that the Studio prototype doesn't edit yet (say so honestly). Every page has a screen now. */
const NOT_YET = /** @type {Record<string, string>} */ ({ theme: 'The site\u2019s picture (fixed)' });

/**
 * @param {string} path
 * @returns {{ label: string, href: string | null }}
 */
export function whereTo(path) {
  for (const [prefix, screen, g, key] of COLLECTIONS) {
    if (!path.startsWith(`${prefix}.`)) continue;
    const index = Number(path.slice(prefix.length + 1).split('.')[0]);
    const item = (store.get(prefix) ?? [])[index];
    const s = screenById(screen);
    const name = item?.name ?? item?.title ?? `#${index + 1}`;
    return { label: `${s?.title ?? screen} › ${name}`, href: item ? `/studio/${screen}/#edit=${g}:${encodeURIComponent(item[key])}` : `/studio/${screen}/` };
  }
  const file = path.split('.')[0];
  if (file === 'home') {
    const index = Number(path.split('.')[2]);
    const sec = store.get('home.sections')?.[index];
    return { label: `Home page${sec ? ` › ${HOME_SECTION_NAMES[sec.id] ?? sec.id}` : ''}`, href: '/studio/home/' };
  }
  if (FILES[file]) return { label: screenById(FILES[file])?.title ?? file, href: `/studio/${FILES[file]}/` };
  return { label: `${NOT_YET[file] ?? file} (not in the Studio yet)`, href: null };
}
