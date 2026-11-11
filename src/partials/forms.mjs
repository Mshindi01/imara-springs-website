// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { icon } from './icon.mjs';

/**
 * A labelled form field with an optional hint and an error slot (filled by ui/forms.js).
 * @param {{ id: string, name: string, label: string, type?: string, required?: boolean, hint?: string,
 *           autocomplete?: string, placeholder?: string, multiline?: boolean, onDark?: boolean }} props
 */
export function field({ id, name, label, type = 'text', required = false, hint, autocomplete, placeholder, multiline = false }) {
  const describedBy = [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(' ');
  const control = attrs({
    id,
    name,
    class: 'field__control',
    type: multiline ? null : type,
    required,
    autocomplete,
    placeholder,
    'aria-describedby': describedBy,
  });
  return html`<div class="field">
    <label class="field__label" for="${id}">${label}${required ? html`<span class="field__req" aria-hidden="true"> *</span>` : html`<span class="field__opt"> (optional)</span>`}</label>
    ${hint ? html`<p class="field__hint" id="${id}-hint">${hint}</p>` : ''}
    ${multiline ? html`<textarea${control} rows="4"></textarea>` : html`<input${control}>`}
    <p class="field__error" id="${id}-error" hidden></p>
  </div>`;
}

/**
 * The newsletter form. In Part A it is NOT connected: nothing is sent or stored.
 * With JS (ui/forms.js) a submit shows an inline "coming soon" message.
 * Without JS the button stays disabled, so no address ever ends up in a URL.
 * @param {{ id?: string, title?: string, text?: string, variant?: 'leaf' | 'plain', headingTag?: 'h2' | 'h3', successMessage?: string }} [props]
 */
export function newsletterForm({
  id = 'newsletter',
  title = 'Stay in the loop',
  text = 'News, events and encouragement from across our church family.',
  variant = 'leaf',
  headingTag = 'h2',
  successMessage = "Coming soon: we're setting up our newsletter. Nothing was sent or saved, so please check back soon.",
} = {}) {
  return html`<div${attrs({ class: ['newsletter', `newsletter--${variant}`] })}>
    <div class="newsletter__intro">
      ${headingTag === 'h3' ? html`<h3 id="${id}-title">${title}</h3>` : html`<h2 id="${id}-title">${title}</h2>`}
      <p>${text}</p>
    </div>
    <form class="newsletter__form" data-coming-soon data-success="${successMessage}" aria-labelledby="${id}-title" novalidate>
      <div class="newsletter__fields">
        ${field({ id: `${id}-name`, name: 'name', label: 'First name', autocomplete: 'given-name' })}
        ${field({ id: `${id}-email`, name: 'email', label: 'Email address', type: 'email', required: true, autocomplete: 'email' })}
      </div>
      <button class="btn btn--secondary" type="submit" disabled data-enable><span class="btn__label">Sign me up</span>${icon('mail', { className: 'btn__icon' })}</button>
      <p class="newsletter__note">Sign-ups open soon. We'll only use your email to send church news (<a href="${url('/privacy/')}">privacy</a>).</p>
      <div class="newsletter__status" role="status" aria-live="polite"></div>
    </form>
  </div>`;
}
