// @ts-check
/** Small helpers for reading the data files. */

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
