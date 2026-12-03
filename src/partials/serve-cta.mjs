// @ts-check
import { html } from '../lib/html.mjs';
import { isKnown } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { button } from './button.mjs';
import { modal } from './dialog.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/**
 * "I'd like to serve": a button to the church's ChurchTrac link (site.json connectCardUrl,
 * a new tab): the same link is used for everything people sign up for through ChurchTrac
 * (decided 2026-12-03). If there were no link it would open a small "coming soon" note
 * instead of linking nowhere (the Give-soon pattern; "dialog" module).
 * @param {BuildContext} ctx
 * @param {{ id: string, variant?: 'primary' | 'secondary' | 'outline' }} opts  id: unique per page
 */
export function serveCta(ctx, { id, variant = 'primary' }) {
  const serve = ctx.site.cta.serve;
  const href = ctx.site.connectCardUrl;
  if (isKnown(href)) {
    return button({ label: serve.label, href, external: true, variant, iconName: 'hand-heart' });
  }
  const dialogId = `serve-soon-${id}`;
  return html`<span class="serve-cta">
    ${button({ label: serve.label, variant, iconName: 'hand-heart', extra: { 'data-dialog-open': dialogId, hidden: true } })}
    <span class="serve-cta__note" data-dialog-fallback="${dialogId}">${icon('info')} ${serve.soon.title}. ${serve.soon.text}</span>
    ${modal({ id: dialogId, title: serve.soon.title, body: html`<p>${serve.soon.text}</p>` })}
  </span>`;
}
