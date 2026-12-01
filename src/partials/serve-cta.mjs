// @ts-check
import { html } from '../lib/html.mjs';
import { isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { modal } from './dialog.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * "I'd like to serve": a button to the church's ChurchTrac serve form (site.json
 * cta.serve.href, a new tab). Until that link is set it opens a small "coming soon"
 * note instead of linking nowhere (the Give-soon pattern; "dialog" module); without
 * JS the note shows inline.
 * @param {BuildContext} ctx
 * @param {{ id: string, variant?: 'primary' | 'secondary' | 'outline' }} opts  id: unique per page
 */
export function serveCta(ctx, { id, variant = 'primary' }) {
  const serve = ctx.site.cta.serve;
  if (isKnown(serve.href)) {
    return button({ label: serve.label, href: serve.href, external: true, variant, iconName: 'hand-heart' });
  }
  const dialogId = `serve-soon-${id}`;
  return html`<span class="serve-cta">
    ${button({ label: serve.label, variant, iconName: 'hand-heart', extra: { 'data-dialog-open': dialogId, hidden: true } })}
    <span class="serve-cta__note" data-dialog-fallback="${dialogId}">${icon('info')} ${serve.soon.title}. ${serve.soon.text}</span>
    ${modal({ id: dialogId, title: serve.soon.title, body: html`<p>${serve.soon.text}</p>` })}
  </span>`;
}
