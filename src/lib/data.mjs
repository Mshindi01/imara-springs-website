// @ts-check
/** Small helpers for reading the data files. */
import { youtubeId, watchUrl } from './youtube.mjs';

/**
 * A page section by id from a data file with a `sections` array (home.json and later pages).
 * Throws if it is missing, so a typo in a template fails the build.
 * @param {{ sections: { id: string }[] }} page
 * @param {string} id
 * @returns {any}
 */
export function sectionById(page, id) {
  const section = page.sections.find((s) => s.id === id);
  if (!section) throw new Error(`No section "${id}" in the page data`);
  return section;
}

/**
 * Announcements for display: featured first, then by date (soonest first).
 * @param {import('./types.mjs').Announcement[]} items
 * @param {{ branch?: string, limit?: number }} [opts]
 */
export function sortedAnnouncements(items, { branch, limit } = {}) {
  const list = items
    .filter((a) => !branch || a.branch === 'all' || a.branch === branch)
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.date.localeCompare(b.date));
  return limit ? list.slice(0, limit) : list;
}

/**
 * Upcoming events, soonest first (featured first when `featuredFirst`).
 * @param {import('./types.mjs').ChurchEvent[]} items
 * @param {{ type?: string, branch?: string, limit?: number, from?: Date, featuredFirst?: boolean }} [opts]
 */
export function upcomingEvents(items, { type, branch, limit, from = new Date(), featuredFirst = false } = {}) {
  const list = items
    .filter((e) => new Date(e.end ?? e.start) >= from)
    .filter((e) => !type || e.type === type)
    .filter((e) => !branch || e.branch === 'all' || e.branch === branch)
    .sort((a, b) => (featuredFirst ? Number(Boolean(b.featured)) - Number(Boolean(a.featured)) : 0) || a.start.localeCompare(b.start));
  return limit ? list.slice(0, limit) : list;
}

/**
 * Group items by calendar month (Nairobi time), keeping their order.
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string} dateOf
 * @param {(value: string) => { key: string, label: string }} monthOf
 */
export function groupByMonth(items, dateOf, monthOf) {
  /** @type {Map<string, { key: string, label: string, items: T[] }>} */
  const groups = new Map();
  for (const item of items) {
    const m = monthOf(dateOf(item));
    if (!groups.has(m.key)) groups.set(m.key, { ...m, items: [] });
    groups.get(m.key)?.items.push(item);
  }
  return [...groups.values()];
}

/**
 * People who may appear on the site: approved people, plus clearly-labelled samples
 * (layout previews; PRIVACY.md §4: samples never carry a real photo).
 * @template {{ approved: boolean, sample?: boolean }} T
 * @param {T[]} list
 */
export function visiblePeople(list) {
  return list.filter((p) => p.approved || p.sample);
}

/**
 * The leaders shown on one branch page: lead pastors who also serve there (the section
 * is left out when there are none) and the branch's executive pastors.
 * @param {{ leadPastors: import('./types.mjs').Person[], executivePastors: import('./types.mjs').Person[] }} people
 * @param {string} slug
 */
export function branchLeaders(people, slug) {
  return {
    leads: visiblePeople(people.leadPastors).filter((p) => p.serves?.includes(slug)),
    executives: visiblePeople(people.executivePastors).filter((p) => p.branch === slug),
  };
}

/**
 * A branch's live service, when its live link is set (locations.json "live.url"; the CMS
 * in Part C). null = not live: the live player and the "Join us live" card don't render.
 * @param {import('./types.mjs').Branch} b
 */
export function liveOf(b) {
  const id = youtubeId(b.live?.url);
  if (!id) return null;
  const title = b.live?.title?.trim() || `${b.name} is live`;
  return { id, title, sample: Boolean(b.live?.sample), watch: watchUrl(id) };
}
