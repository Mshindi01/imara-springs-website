// @ts-check
/**
 * Users & roles (a mock): the people who can sign in, their role and where it applies,
 * invitations (no open sign-up), and a table of what each role can use.
 */
import * as store from '../store.js';
import { h, icon } from '../dom.js';
import { ROLES, SCREENS } from '../schema.js';
import { renderFields } from '../form.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const studio = store.get('studio');
  page.root.append(
    h(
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
            template: { id: '', name: '', email: '', role: 'editor', branch: '', ministry: '' },
            fields: [
              { key: 'name', label: 'Name', type: 'text', required: true, max: 60 },
              { key: 'email', label: 'Email', type: 'text', max: 120, pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', help: 'Their email address.' },
              { key: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r.id, label: r.label })) },
              { key: 'branch', label: 'Location (branch and ministry editors)', type: 'select', optionsFrom: 'branches', empty: 'Not needed' },
              { key: 'ministry', label: 'Ministry (ministry editors)', type: 'select', optionsFrom: 'ministries', empty: 'Not needed' },
            ],
          },
        ],
        studio,
        { ...page.ctx, path: 'studio' }
      )
    ),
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
                  const scoped = yes && ((r.id === 'branch' && ['locations', 'posts', 'events', 'stories', 'media'].includes(s.id)) || (r.id === 'ministry' && ['posts', 'events'].includes(s.id)));
                  return h('td', { class: yes ? 'is-yes' : 'is-no' }, yes ? icon('check') : '', h('span', { text: yes ? (scoped ? 'Their own' : 'Yes') : 'No' }));
                })
              )
            )
          )
        )
      ),
      h('p', { class: 's-field__help', text: 'Approving people and stories, and switching "Approved" on, is for Admins and Approvers only.' })
    )
  );
}
