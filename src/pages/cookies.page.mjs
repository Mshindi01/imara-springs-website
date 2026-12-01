// @ts-check
/*
 * Cookie policy (/cookies/): what cookies are, who may set them on this website and
 * when, and how to change your choice (opens the settings from partials/consent.mjs).
 * Copy: src/data/cookies.json. Keep it in step with what the site really loads.
 */
import { html } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { formatDate } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { pageHero } from '../partials/page-hero.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.cookies;
  return { title: m.title, description: m.description, modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { page, table, settings, updated } = ctx.data.cookies;
  return html`${pageHero({
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Cookie policy' }],
    })}
    <section class="section cookies-what" aria-labelledby="cookies-what-title">
      <div class="container split split--feature">
        <div class="stack" data-reveal>
          <p class="eyebrow">The basics</p>
          <h2 id="cookies-what-title">${page.whatTitle}</h2>
        </div>
        <div class="stack" data-reveal style="--i: 1">
          <p>${page.what}</p>
          <ul class="privacy-list" role="list">
            ${settings.categories.map(
              (/** @type {{ title: string, text: string }} */ c) => html`<li><strong>${c.title}:</strong> ${c.text}</li>`
            )}
          </ul>
        </div>
      </div>
    </section>
    <section class="section section--mist cookies-table" aria-labelledby="cookies-table-title">
      <div class="container stack">
        <h2 id="cookies-table-title" data-reveal>${page.tableTitle}</h2>
        <div class="cookie-table__wrap" data-reveal>
          <table class="cookie-table">
            <thead>
              <tr><th scope="col">Who</th><th scope="col">What for</th><th scope="col">When</th><th scope="col">Their policy</th></tr>
            </thead>
            <tbody>
              ${table.map(
                (/** @type {{ provider: string, what: string, when: string, policy: string | null }} */ r) => html`<tr>
                  <th scope="row" data-label="Who">${r.provider}</th>
                  <td data-label="What for">${r.what}</td>
                  <td data-label="When">${r.when}</td>
                  <td data-label="Their policy">${r.policy
                    ? html`<a href="${r.policy}" target="_blank" rel="noopener">Read it ${icon('arrow-up-right')}<span class="sr-only"> (opens in a new tab)</span></a>`
                    : 'On their website'}</td>
                </tr>`
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="section cookies-change" aria-labelledby="cookies-change-title">
      <div class="container split split--feature">
        <div class="stack" data-reveal>
          <p class="eyebrow">Your choice</p>
          <h2 id="cookies-change-title">${page.changeTitle}</h2>
        </div>
        <div class="stack" data-reveal style="--i: 1">
          <p>${page.change}</p>
          <p><button type="button" class="btn btn--primary" data-cookie-settings hidden>${icon('cookie')}<span>${page.changeButton}</span></button></p>
          <noscript><p class="muted">${page.changeNoJs}</p></noscript>
          <p class="muted">See also our <a href="${url('/privacy/')}">privacy &amp; data protection</a> page. Last updated <time datetime="${updated}">${formatDate(updated)}</time>.</p>
        </div>
      </div>
    </section>`;
}
