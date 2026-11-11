// @ts-check
/**
 * forms.js: Part A forms are NOT connected (CLAUDE.md §2.6). On submit we validate
 * accessibly (aria-invalid + a described error, focus the first problem) and then
 * show an inline "coming soon" message. Nothing is sent or stored, anywhere.
 */

const MESSAGES = {
  valueMissing: 'Please enter your email address.',
  typeMismatch: 'Please enter an email address like name@example.com.',
};

/** @param {HTMLInputElement | HTMLTextAreaElement} input */
function showError(input) {
  const error = /** @type {HTMLElement | null} */ (document.getElementById(`${input.id}-error`));
  const v = input.validity;
  const message = v.valid ? '' : v.valueMissing ? MESSAGES.valueMissing : v.typeMismatch ? MESSAGES.typeMismatch : input.validationMessage;
  input.setAttribute('aria-invalid', String(!v.valid));
  if (error) {
    error.textContent = message;
    error.hidden = v.valid;
  }
  return v.valid;
}

/** @param {HTMLFormElement} form */
function setup(form) {
  form.querySelectorAll('[data-enable]').forEach((el) => /** @type {HTMLButtonElement} */ (el).removeAttribute('disabled'));
  const status = /** @type {HTMLElement | null} */ (form.querySelector('[role="status"]'));
  const fields = /** @type {(HTMLInputElement | HTMLTextAreaElement)[]} */ ([...form.querySelectorAll('input, textarea')]);

  fields.forEach((f) =>
    f.addEventListener('blur', () => {
      if (f.getAttribute('aria-invalid') === 'true') showError(f);
    })
  );

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const invalid = fields.filter((f) => !showError(f));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    if (status) {
      const name = /** @type {HTMLInputElement | null} */ (form.querySelector('[name="name"]'))?.value.trim();
      status.innerHTML = '';
      const icon = form.querySelector('.btn__icon')?.cloneNode(true);
      const text = document.createElement('p');
      text.textContent = `Thank you${name ? `, ${name}` : ''}! ${form.dataset.success ?? "Sign-ups aren't switched on yet, so nothing was sent or saved."}`;
      if (icon instanceof SVGElement) {
        icon.setAttribute('class', 'icon');
        icon.querySelector('use')?.setAttribute('href', (icon.querySelector('use')?.getAttribute('href') ?? '').replace(/#i-[\w-]+$/, '#i-check'));
        status.append(icon);
      }
      status.append(text);
    }
    form.reset();
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
  });
}

export function init() {
  document.querySelectorAll('form[data-coming-soon]').forEach((el) => setup(/** @type {HTMLFormElement} */ (el)));
}
