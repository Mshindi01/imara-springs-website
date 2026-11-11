// @ts-check
import { html } from '../../lib/html.mjs';
import { newsletterForm } from '../forms.mjs';

/**
 * 11 · Stay in the loop: the styled newsletter form (not connected in Part A).
 * @param {import('../../lib/types.mjs').BuildContext} _ctx
 * @param {any} s  home.json section "newsletter"
 */
export function homeNewsletter(_ctx, s) {
  return html`<section class="section home-newsletter" aria-label="${s.title}">
    <div class="container" data-reveal>
      ${newsletterForm({ id: 'home-newsletter', title: s.title, text: s.text, successMessage: s.successMessage })}
    </div>
  </section>`;
}
