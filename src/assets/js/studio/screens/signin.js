// @ts-check
/**
 * Sign in (a mock): type any name and pick a role to see the Studio as that person would.
 * In C2 this becomes the real sign-in (docs/AUTH_DESIGN.md): email + password, invitations.
 */
import * as store from '../store.js';
import { h, button, nextId } from '../dom.js';
import { ROLES } from '../schema.js';
import { optionsFrom } from '../form.js';

/** @param {import('../app.js').Page} page */
export function render(page) {
  const nameId = nextId('name');
  const roleName = nextId('role');
  const branchId = nextId('branch');
  const ministryId = nextId('ministry');
  const current = store.user();
  const name = h('input', { id: nameId, class: 's-input', type: 'text', autocomplete: 'name', required: true, value: current?.name ?? '' });
  const branch = h('select', { id: branchId, class: 's-input s-input--short' }, optionsFrom('branches').map((o) => h('option', { value: o.value, text: o.label })));
  const ministry = h('select', { id: ministryId, class: 's-input s-input--short' }, optionsFrom('ministries').map((o) => h('option', { value: o.value, text: o.label })));
  if (current?.branch) branch.value = current.branch;
  if (current?.ministry) ministry.value = current.ministry;
  const branchRow = h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: branchId, text: 'Your location' }), branch);
  const ministryRow = h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: ministryId, text: 'Your ministry' }), ministry);
  const error = h('p', { class: 's-field__error', hidden: true, role: 'alert' });

  const radios = ROLES.map((r, i) => {
    const input = h('input', { type: 'radio', name: roleName, id: `${roleName}-${r.id}`, value: r.id, checked: current ? current.role === r.id : i === 0 });
    return h('label', { class: 's-role', for: `${roleName}-${r.id}` }, input, h('span', {}, h('strong', { text: r.label }), h('span', { text: r.text })));
  });
  const role = () => /** @type {HTMLInputElement | null} */ (document.querySelector(`input[name="${roleName}"]:checked`))?.value ?? 'admin';
  const sync = () => {
    branchRow.hidden = !['branch', 'ministry'].includes(role());
    ministryRow.hidden = role() !== 'ministry';
  };

  const form = h(
    'form',
    {
      class: 's-card s-signin',
      novalidate: true,
      on: {
        change: sync,
        submit: (/** @type {Event} */ e) => {
          e.preventDefault();
          if (!name.value.trim()) {
            error.textContent = 'Type your name (any name works in this practice version).';
            error.hidden = false;
            name.setAttribute('aria-invalid', 'true');
            name.focus();
            return;
          }
          const r = role();
          store.setUser({ name: name.value.trim(), role: r, branch: ['branch', 'ministry'].includes(r) ? branch.value : '', ministry: r === 'ministry' ? ministry.value : '' });
          location.href = page.href('/studio/dashboard/');
        },
      },
    },
    h('div', { class: 's-field' }, h('label', { class: 's-field__label', for: nameId, text: 'Your name' }), name, error),
    h('fieldset', { class: 's-field' }, h('legend', { class: 's-field__label', text: 'See the Studio as' }), h('div', { class: 's-roles' }, radios)),
    branchRow,
    ministryRow,
    h('p', { class: 's-field__help', text: 'In the finished Studio you sign in with your email and a password, and the church office decides your role.' }),
    button('Open the Studio', { variant: 'primary', type: 'submit', iconName: 'log-in' })
  );
  sync();
  page.root.append(form);
  name.focus();
}
