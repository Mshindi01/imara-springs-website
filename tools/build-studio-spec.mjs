// @ts-check
/**
 * Writes docs/STUDIO_SPEC.md from the Studio schema (src/assets/js/studio/schema.js), so
 * the spec always matches the screens. The hand-written parts (intro, notes for C2) live
 * in this file; re-run after every change to the schema:
 *
 *   npm run studio:spec
 */
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT } from './lib/shared.mjs';
import { SCREENS, ROLES, HOME_FIELDS, HOME_SECTION_NAMES, PLATFORMS } from '../src/assets/js/studio/schema.js';

const roleNames = (/** @type {string[]} */ ids) => (ids.length === ROLES.length ? 'Everyone' : ids.map((id) => ROLES.find((r) => r.id === id)?.label ?? id).join(', '));

const TYPE = /** @type {Record<string, string>} */ ({
  text: 'Short text',
  textarea: 'Long text',
  rich: 'Rich text (bold, italic, links only)',
  number: 'Number',
  date: 'Date',
  datetime: 'Date + time (EAT, +03:00)',
  select: 'Choice',
  switch: 'Yes / no',
  link: 'Link (https://, tel:, mailto: or /page/; never WhatsApp)',
  phone: 'Kenyan phone number',
  slug: 'Web address part (a-z, 0-9, -), unique',
  schedule: 'Publish now / at a date + time',
  tags: 'Several choices',
  bump: 'Version counter',
  file: 'File (PDF)',
  youtube: 'YouTube link',
  media: 'Photo (cropped + compressed) or YouTube video',
  live: 'Live link + title, start and auto-expiry',
  group: 'Group',
  list: 'List (add, remove, reorder)',
  blocks: 'Blocks: paragraph (rich text) · photo + caption · YouTube + title · pull quote + who said it',
});

/** @param {any} f */
function limits(f) {
  const out = [];
  if (f.max && f.type !== 'number') out.push(`≤ ${f.max} chars`);
  if (f.type === 'number' && (f.min != null || f.max != null)) out.push(`${f.min ?? ''}–${f.max ?? ''}`);
  if (f.pattern) out.push(`pattern \`${f.pattern}\``);
  if (f.ratio) out.push(`shape ${f.ratio}`);
  if (f.photoOnly) out.push('photo only');
  if (f.options) out.push(f.options.map((/** @type {any} */ o) => o.value).join(' / '));
  if (f.optionsFrom) out.push(`from ${f.optionsFrom}`);
  if (f.of) out.push(`each: ${TYPE[f.of] ?? f.of}`);
  if (f.fixed) out.push('fixed items');
  if (f.only) out.push(`only in ${f.only}`);
  return out.join('; ');
}

/**
 * @param {any[]} fields @param {string} base @param {string} who @param {number} depth
 * @returns {string[]}
 */
function rows(fields, base, who, depth = 0) {
  /** @type {string[]} */
  const out = [];
  for (const f of fields) {
    const path = `${base}${base ? '.' : ''}${f.key}${f.type === 'list' || f.type === 'blocks' ? '[]' : ''}`;
    const pad = depth ? `${'&nbsp;&nbsp;'.repeat(depth)}↳ ` : '';
    const label = String(f.label).replace(/\|/g, '/');
    out.push(`| ${pad}${label} | \`${path}\` | ${TYPE[f.type] ?? f.type} | ${f.required ? 'yes' : ''} | ${limits(f).replace(/\|/g, '/')} | ${f.roles ? roleNames(f.roles) : who} | ${f.shows ?? ''} |`);
    if (f.fields) out.push(...rows(f.fields, path, who, depth + 1));
  }
  return out;
}

const HEAD = '| Field | Data path | Type | Needed | Limits | Who may edit | Shows on the site |\n|---|---|---|---|---|---|---|';

/** @param {any} s */
function screenDoc(s) {
  const who = roleNames(s.roles);
  const parts = [`### ${s.title} (\`/studio/${s.id === 'signin' ? '' : `${s.id}/`}\`)`, '', s.intro, '', `- **Who sees it:** ${who}`];
  if (s.files?.length) parts.push(`- **Edits:** ${s.files.map((/** @type {string} */ f) => (f === 'studio' ? '`studio` (Studio-only data)' : `\`src/data/${f}.json\``)).join(', ')}`);
  if (s.preview) parts.push(`- **Preview:** \`${s.preview}\``);
  for (const sec of s.sections ?? []) {
    const base = sec.each ? `${sec.each.path}[]` : sec.path ?? '';
    parts.push('', `**${sec.title}**${sec.each ? ' (one per item)' : ''}`, '', HEAD, ...rows(sec.fields, base, who));
  }
  if (s.collection) {
    const c = s.collection;
    parts.push('', `- **Items:** ${c.groups.map((/** @type {any} */ g) => `${g.label} (\`${g.path}[]\`)`).join(', ')}; key \`${c.key}\`${c.fixed ? '; fixed (no add/remove)' : '; add, remove (→ Recently removed)'}${c.sortable ? '; reorder by drag or Move up/down' : ''}${c.search ? '; search' : ''}${c.filters ? `; filter by ${c.filters.map((/** @type {any} */ f) => f.label).join(', ')}` : ''}${c.tools?.includes('import') ? '; **import from Excel/CSV**' : ''}`);
    for (const sec of c.sections) {
      parts.push('', `**${sec.title}**${sec.only ? ` (only ${sec.only})` : ''}`, '', HEAD, ...rows(sec.fields, `${c.groups.length === 1 ? c.groups[0].path : '<group>'}[]`, who));
    }
  }
  if (s.id === 'home') {
    parts.push('', `- **Sections:** ${Object.values(HOME_SECTION_NAMES).join(' · ')}. Each: \`home.sections[].visible\` (Yes / no) and its order; then whichever of these fields the section has:`, '', HEAD, ...rows(Object.values(HOME_FIELDS), 'home.sections[]', who));
  }
  if (s.id === 'theme') {
    parts.push('', HEAD, ...rows(
      [
        { key: 'year', label: 'Year', type: 'number' },
        { key: 'name', label: 'Theme name', type: 'text', max: 60 },
        { key: 'tagline', label: 'Tagline', type: 'text', max: 60 },
        { key: 'heroImage', label: 'Theme picture', type: 'media', ratio: '16:9', photoOnly: true },
        { key: 'accent', label: 'Accent colour', type: 'text', pattern: '^#[0-9A-F]{6}$', shows: 'Main buttons; every text pair re-checked (≥ 4.5:1), unreadable pairs block saving' },
        { key: 'deep', label: 'Deep colour', type: 'text', pattern: '^#[0-9A-F]{6}$' },
        { key: 'sky', label: 'Sky colour', type: 'text', pattern: '^#[0-9A-F]{6}$' },
      ],
      'theme',
      who
    ), ...rows([{ key: 'themeSchedule.date', label: 'Switch on (date)', type: 'date' }, { key: 'themeSchedule.name', label: 'Next theme name', type: 'text' }, { key: 'pastThemes', label: 'Past themes', type: 'list', fields: [{ key: 'year', label: 'Year', type: 'number' }, { key: 'name', label: 'Name', type: 'text' }, { key: 'accent/deep/sky', label: 'Colours', type: 'text' }] }], 'studio', who));
  }
  if (s.id === 'media') {
    parts.push('', HEAD, ...rows([{ key: '<media value>', label: 'Per photo', type: 'group', fields: [{ key: 'who', label: 'Who is in it', type: 'text', max: 120 }, { key: 'permission', label: 'Everyone agreed', type: 'switch' }, { key: 'children', label: 'Children in it (never named)', type: 'switch' }] }], 'studio.media', who), '', '- **Computed:** where each picture is used (every media field in the data), original size and the compressed sizes.');
  }
  if (s.id === 'users') {
    parts.push('', HEAD, ...rows([{ key: 'users', label: 'Users', type: 'list', fields: [{ key: 'name', label: 'Name', type: 'text', required: true }, { key: 'email', label: 'Email', type: 'text' }, { key: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r.id })) }, { key: 'branch', label: 'Location scope', type: 'select', optionsFrom: 'branches' }, { key: 'ministry', label: 'Ministry scope', type: 'select', optionsFrom: 'ministries' }] }], 'studio', who));
  }
  return parts.join('\n');
}

const matrix = [
  `| Screen | ${ROLES.map((r) => r.label).join(' | ')} |`,
  `|---|${ROLES.map(() => '---').join('|')}|`,
  ...SCREENS.filter((s) => s.id !== 'signin').map((s) => `| ${s.title} | ${ROLES.map((r) => (s.roles.includes(r.id) ? 'yes' : '')).join(' | ')} |`),
].join('\n');

const doc = `# Studio spec (C1 prototype → C2 database)

> **Generated** by \`npm run studio:spec\` from \`src/assets/js/studio/schema.js\`. Don't edit the tables by hand: change the schema, rebuild, re-run.
> Status: **draft for client review** (see \`docs/STUDIO_REVIEW.md\`). When every screen is signed off, this file is the input for C2's database design (\`docs/DB_SCHEMA.md\`, Gate 1).

## How the prototype works
- **Where:** \`/studio/\` on the Netlify site. Hidden from search engines (noindex, \`Disallow: /studio/\`, not in the sitemap) and never linked from the public site (\`tools/check.mjs\` enforces all of this). The address is unlisted, not secret: anyone with it can open the Studio, and its data includes everything in \`src/data\`, including unapproved bios (Dennis's decision, 2026-12-03).
- **Data:** the build writes \`dist/studio/seed.json\` (every \`src/data\` file, the colour tokens, a hash). Edits live in this browser only (\`localStorage\` key \`imara-studio-draft\`, version 1: the changed files, Recently removed, History, the mock user). Photos added in the Studio are cropped, compressed (WebP, JPEG fallback; sizes 2400/1600/800 for wide slots, 1600/800 otherwise; camera data and GPS dropped) and kept in IndexedDB (\`imara-studio\`). **Reset** clears both.
- **Saving:** one main action per screen, **Save draft** (Ctrl/⌘ + S). Every field is checked first (needed fields, link format, no WhatsApp, Kenyan phone numbers, unique web addresses, readable colours); problems are listed with links to each field.
- **History:** each save keeps the version before it (per data file, latest 60). **Go back** restores it, and is itself a change that can be undone.
- **Recently removed:** removing a list item keeps it for 30 days with where it was; **Put it back** restores it in place.
- **Preview:** opens the public page beside a list of what changed on this device (the website itself changes only in C2). The Theme screen is a true live preview.
- **The website grows with its content:** each location screen shows which sections are live and which stay hidden until they have something in them (mirrors \`branchHas()\` in \`src/templates/location.mjs\`).

## Notes for C2 (the database)
- **New fields the Studio adds** (not in \`src/data\` yet): \`stories[].permission.{given,by,date}\`, \`ministries[].posters[]\` (who may post updates), \`resources[].category\`, \`announcements[]/posts[].publishAt\`, \`locations.branches[].live.{startedAt,expiresAt}\`, \`cookies.version\` (bumping it re-asks every visitor), and the Studio-only data: users, roles and scopes, per-photo consent (\`studio.media\`), past themes and the scheduled theme switch.
- **Rich text:** paragraph blocks store a safe HTML subset (\`<strong> <em> <a href> <br>\` only); the public templates render paragraphs as plain text today, so C2 must render the subset (and re-sanitise on the server).
- **Media values** are one of: a photo id, an \`images/…\` path, a YouTube link, or (prototype only) \`studio-photo:<id>\`. In C2 they become rows in the media table (original, crops, focal point in % of the crop, consent fields, where used).
- **Keys:** locations and pillars by \`slug\` (fixed set); ministries and stories by \`slug\`; posts by \`id\` + unique \`slug\` (\`/news/<slug>/\`); events, people, milestones, resources by \`id\`. New items get \`<slug-of-title>-<3 random chars>\`.
- **Role scopes** are enforced in the prototype's lists only (UI); C2 must enforce them on the server.
- **Social platforms:** ${PLATFORMS.map((p) => p.label).join(', ')}.

## Roles

${ROLES.map((r) => `- **${r.label}:** ${r.text}`).join('\n')}

${matrix}

("Branch editor" sees only their own location, and its posts and events; "Ministry editor" only their ministry's posts and events.)

## Screens

${SCREENS.map(screenDoc).join('\n\n')}
`;

await writeFile(join(ROOT, 'docs/STUDIO_SPEC.md'), doc);
console.log(`✓ studio spec: ${SCREENS.length} screens → docs/STUDIO_SPEC.md`);
