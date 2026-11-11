// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { button } from './button.mjs';

/**
 * Willow's split section: a big serif headline on one side, text + ONE button on the other.
 * @param {{ id: string, eyebrow?: string, title: string, body: import('../lib/html.mjs').SafeHtml | string,
 *           action?: { label: string, href: string, variant?: any, external?: boolean },
 *           tone?: 'white' | 'mist' | 'deep', reverse?: boolean }} props
 */
export function split({ id, eyebrow, title, body, action, tone = 'white', reverse = false }) {
  return html`<section${attrs({ class: ['section', 'split-section', tone !== 'white' && `section--${tone}`], 'aria-labelledby': id })}>
    <div${attrs({ class: ['container', 'split', 'split--feature', reverse && 'split--reverse'] })}>
      <div class="split__head" data-reveal>
        ${eyebrow ? html`<p${attrs({ class: ['eyebrow', tone === 'deep' && 'eyebrow--on-dark'] })}>${eyebrow}</p>` : ''}
        <h2 id="${id}">${title}</h2>
      </div>
      <div class="split__body stack" data-reveal style="--i: 1">
        ${typeof body === 'string' ? html`<p>${body}</p>` : body}
        ${action
          ? html`<p class="split__action">${button({
              label: action.label,
              href: action.href,
              external: action.external,
              variant: action.variant ?? (tone === 'deep' ? 'primary' : 'secondary'),
            })}</p>`
          : ''}
      </div>
    </div>
  </section>`;
}
