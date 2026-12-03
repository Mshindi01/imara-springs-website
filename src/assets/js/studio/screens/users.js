// @ts-check
/**
 * Users & roles (a mock): the people who can sign in (church editors and branch editors),
 * invitations (no open sign-up), what each role can use, and the activity log: who did
 * what, and when (store.activity()). In C2 the log is the audit_log table.
 */
import * as store from '../store.js';
import { h, icon, clear, nextId, when } from '../dom.js';
import { ROLES, SCREENS, screenById } from '../schema.js';
import { renderFields } from '../form.js';
import { friendlyPath, roleLabel } from '../app.js';
import { savable, pathsUnit } from '../units.js';

const ACTIONS = /** @type {Record<string, string>} */ ({ 'signed in': 'Signed in', saved: 'Saved changes', removed: 'Removed', moved: 'Changed the order', 'put back': 'Put back', 'went back': 'Went back to an earlier version' });

/** The activity log, with filters by person and by kind of action. */
function activityLog(/** @type {import('../app.js').Page} */ page) {
  const log = store.activity();
  const people = [...new Set(log.map((l) => l.by))];
  const who = h('select', { id: nextId('who'), class: 's-input s-input--short' }, h('option', { value: '', text: 'Everyone' }), people.map((p) => h('option', { value: p, text: p })));
  const what = h('select', { id: nextId('what'), class: 's-input s-input--short' }, h('option', { value: '', text: 'Everything' }), Object.entries(ACTIONS).map(([v, l]) => h('option', { value: v, text: l })));
  const body = h('div');
  const draw = () => {
    const rows = log.filter((l) => (!who.value || l.by === who.value) && (!what.value || l.action === what.value));
    clear(body).append(
      rows.length
        ? h(
            'div',
            { class: 's-tablewrap', tabindex: '0', role: 'region', 'aria-label': 'Activity log' },
            h(
              'table',
              { class: 's-table s-log' },
              h('thead', {}, h('tr', {}, ['When', 'Who', 'What', 'Where', 'What changed'].map((t) => h('th', { scope: 'col', text: t })))),
              h(
                'tbody',
                {},
                rows.map((l) => {
                  const screen = screenById(l.screen);
                  return h(
                    'tr',
                    {},
                    h('td', { class: 's-log__when', text: when(l.at) }),
                    h('td', {}, h('b', { text: l.by }), h('span', { class: 's-log__role', text: `${roleLabel(l.role)}${l.branch ? ` · ${store.get('locations.branches')?.find((/** @type {any} */ b) => b.slug === l.branch)?.name ?? l.branch}` : ''}` })),
                    h('td', {}, h('span', { class: ['s-badge', l.action === 'removed' ? 's-badge--bad' : l.action === 'saved' ? 's-badge--ok' : ''], text: ACTIONS[l.action] ?? l.action }), h('span', { class: 's-log__label', text: l.label })),
                    h('td', {}, screen && screen.id !== 'signin' ? h('a', { href: page.href(`/studio/${screen.id}/`), text: screen.title }) : ''),
                    h('td', { class: 's-log__paths' }, l.paths?.length ? h('ul', {}, l.paths.slice(0, 5).map((p) => h('li', { text: friendlyPath(p) })), l.paths.length > 5 ? h('li', { text: `and ${l.paths.length - 5} more` }) : null) : '')
                  );
                })
              )
            )
          )
        : h('p', { class: 's-field__help', text: log.length ? 'Nothing matches.' : 'Nothing yet. Signing in, saving, removing and putting things back all appear here.' })
    );
  };
  who.addEventListener('change', draw);
  what.addEventListener('change', draw);
  draw();
  return h(
    'section',
    { class: 's-card', id: 'activity' },
    h('h2', { class: 's-h2', text: 'Activity log: who did what, and when' }),
    h('p', { class: 's-card__intro', text: 'Every sign-in, save, removal and restore, newest first. In this practice version it shows what was done on this device; in the finished Studio it shows everyone’s.' }),
    h('div', { class: 's-toolbar' }, h('div', { class: 's-filter' }, h('label', { for: who.id, text: 'Person' }), who), h('div', { class: 's-filter' }, h('label', { for: what.id, text: 'Action' }), what)),
    body
  );
}

/** @param {import('../app.js').Page} page */
export function render(page) {
  const studio = store.get('studio');
  /** @type {HTMLElement} */
  let usersCard;
  page.root.append(
    (usersCard = h(
      'section',
      { class: 's-card' },
      h('h2', { class: 's-h2', text: 'People who can sign in' }),
      h('p', { class: 's-card__intro', text: 'Add someone to send them an invitation by email (in the finished Studio). Nobody can sign themselves up.' }),
      renderFields(
        [
          {
            key: 'users',
            label: 'Users',
            type: 'list',
            add: 'Invite someone',
            title: 'name',
            template: { id: '', name: '', email: '', role: 'branch', branch: 'imara' },
            fields: [
              { key: 'name', label: 'Name', type: 'text', required: true, max: 60 },
              { key: 'email', label: 'Email', type: 'text', max: 120, pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', help: 'Their email address.' },
              { key: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r.id, label: r.label })) },
              { key: 'branch', label: 'Their location (branch editors)', type: 'select', optionsFrom: 'branches', empty: 'Not needed (church editor)' },
            ],
          },
        ],
        studio,
        { ...page.ctx, path: 'studio' }
      )
    )),
    h(
      'section',
      { class: 's-card' },
      h('h2', { class: 's-h2', text: 'What each role can use' }),
      h('ul', { class: 's-roles-list', role: 'list' }, ROLES.map((r) => h('li', {}, h('strong', { text: r.label }), ` ${r.text}`))),
      h(
        'div',
        { class: 's-tablewrap', tabindex: '0', role: 'region', 'aria-label': 'Roles and screens' },
        h(
          'table',
          { class: 's-table s-table--matrix' },
          h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Screen' }), ROLES.map((r) => h('th', { scope: 'col', text: r.label })))),
          h(
            'tbody',
            {},
            SCREENS.filter((s) => s.id !== 'signin').map((s) =>
              h(
                'tr',
                {},
                h('th', { scope: 'row', text: s.title }),
                ROLES.map((r) => {
                  const yes = s.roles.includes(r.id);
                  const scoped = yes && r.id === 'branch' && ['locations', 'posts', 'events', 'stories', 'media'].includes(s.id);
                  return h('td', { class: yes ? 'is-yes' : 'is-no' }, yes ? icon('check') : '', h('span', { text: yes ? (scoped ? 'Their own' : 'Yes') : 'No' }));
                })
              )
            )
          )
        )
      ),
      h('p', { class: 's-field__help', text: 'Approving leaders, photos and stories is for church editors only.' })
    )
  );
  page.root.append(activityLog(page));
  savable(page, usersCard, pathsUnit('People who can sign in', ['studio.users']));
}
