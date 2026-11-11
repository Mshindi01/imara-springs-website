// @ts-check
import { ctaBand } from '../cta-band.mjs';

/**
 * 12 · Big CTA: "Your next step starts with hello." (read-out) + Get Connected.
 * @param {import('../../lib/types.mjs').BuildContext} _ctx
 * @param {any} s  home.json section "cta"
 */
export function homeCta(_ctx, s) {
  return ctaBand({ title: s.title, label: s.button.label, href: s.button.href, script: s.script, id: 'home-cta-title' });
}
