// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { icon } from './icon.mjs';
import { logo } from './logo.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/** @typedef {import('../lib/types.mjs').Branch} Branch */

/**
 * The live service player: border to border, 16:9, with a LIVE badge and the stream's
 * title over it. Rendered only when the branch's live link is set (liveOf()).
 *
 * Privacy (PRIVACY.md §2, CLAUDE.md rule 9): by default nothing loads from YouTube until
 * the visitor presses "Join live", which starts the stream WITH sound (a click allows it).
 * site.json live.autoplayMuted = true makes it start muted as soon as the page opens
 * (a privacy decision: YouTube then loads for everyone), with a visible pause control.
 * Without JS: "Watch on YouTube" opens the stream there. Needs the "live" module.
 *
 * @param {BuildContext} ctx
 * @param {Branch} b
 * @param {{ id: string, title: string, sample: boolean, watch: string }} live
 */
export function livePlayer(ctx, b, live) {
  const autoplay = Boolean(ctx.site.live?.autoplayMuted);
  return html`<section class="live-band" id="live" aria-labelledby="live-title">
    <div${attrs({ class: 'live-band__player', 'data-live': '', 'data-video-id': live.id, 'data-title': live.title, 'data-autoplay': autoplay ? '' : null })}>
      <div class="live-band__poster" aria-hidden="true">${logo('icon', { mono: true })}</div>
    </div>
    <div class="live-band__overlay">
      <div class="container live-band__bar">
        <div class="live-band__text">
          <p class="live-band__meta">
            <span class="live-badge"><span class="live-badge__dot" aria-hidden="true"></span>Live</span>
            ${live.sample ? html`<span class="chip chip--sample">Sample</span>` : ''}
            <span class="live-band__where">${b.name} is live now</span>
          </p>
          <h2 class="live-band__title" id="live-title">${live.title}</h2>
        </div>
        <div class="live-band__actions">
          <button type="button" class="btn btn--primary live-band__join" data-live-join hidden>${icon('play')}<span>Join live</span></button>
          <button type="button" class="btn btn--outline-on-dark live-band__pause" data-live-pause hidden>${icon('pause')}<span>Pause preview</span></button>
          <a class="btn btn--outline-on-dark live-band__youtube" href="${live.watch}" target="_blank" rel="noopener">Watch on YouTube ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
    </div>
    <p class="live-band__note container">${icon('info')} Playing loads YouTube, which may set cookies.</p>
  </section>`;
}
