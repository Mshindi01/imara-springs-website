// @ts-check
/*
 * Give (/give/): CONTENT §3 "Give", Willow-style. "Ways to give": location chips (swap,
 * ImaraLIFE picked first), then its M-Pesa paybill (copyable) and the steps show; the cheque /
 * bank details sit below. All as TEXT from the church's pamphlet; no payment processing.
 * Without JS every location's details are listed.
 */
import { html } from '../lib/html.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { button } from '../partials/button.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { faq, chips } from '../partials/ui.mjs';
import { paybill, mpesaSteps } from '../partials/giving.mjs';
import { url } from '../lib/url.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.give;
  return { title: m.title, description: m.description, bodyClass: 'page-anchored', modules: ['read-out', 'copy', 'chips'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const give = ctx.data.give;
  const verse = isKnown(give.why.verse.text);
  // Ways to give: choose a location first (chips), then its paybill and the M-Pesa steps show.
  const branches = ctx.data.locations.branches.filter((b) => b.give.paybill);

  return html`${pageHero({
      eyebrow: give.hero.eyebrow,
      title: give.hero.title,
      lead: give.hero.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'Give' }],
      buttons: [{ label: give.ways.title, href: '#ways', variant: 'primary', iconName: 'arrow-down' }],
    })}

    <section class="section give-why" aria-labelledby="why-title">
      <div class="container split split--feature">
        <div class="split__head" data-reveal>
          <p class="eyebrow">Generosity</p>
          <h2 id="why-title">${give.why.title}</h2>
        </div>
        <div class="split__body stack" data-reveal style="--i: 1">
          ${isKnown(give.why.body) ? html`<p>${give.why.body}</p>` : html`<p class="muted">${give.why.pending}</p>`}
          <figure class="give-verse">
            <blockquote>${verse ? html`<p>${give.why.verse.text}</p>` : html`<p class="muted">The verse in our church's translation is coming soon.</p>`}</blockquote>
            <figcaption>${give.why.verse.reference}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="section section--deep give-ways" id="ways" aria-labelledby="ways-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow eyebrow--on-dark">${give.ways.eyebrow}</p>
          <h2 id="ways-title">${give.ways.title}</h2>
          <p class="give-ways__text">${give.ways.text}</p>
        </div>
        ${chips({
          label: give.ways.chooseLabel,
          key: 'loc',
          target: '#give-panels',
          mode: 'swap',
          initial: branches.find((b) => b.slug === 'imara')?.slug ?? branches[0]?.slug,
          items: branches.map((b) => ({ value: b.slug, label: b.name })),
        })}
        <div class="give-panels" id="give-panels" data-stack>
          ${branches.map(
            (b) => html`<section class="give-panel" data-filter-item data-loc="${b.slug}" aria-labelledby="give-${b.slug}">
              <h3 class="give-panel__name" id="give-${b.slug}"><a href="${url(`/locations/${b.slug}/`)}">${b.name}</a></h3>
              <div class="give-panel__grid">
                <div class="give-panel__number">
                  ${paybill(b.give.paybill ?? '', { name: b.name, onDark: true })}
                  <p class="give-panel__account">Account: <strong>${give.mpesa.account}</strong></p>
                </div>
                <div class="give-panel__steps">
                  <p class="give-panel__how">${icon('smartphone')} How to give by M-Pesa</p>
                  ${mpesaSteps(ctx, b.give.paybill ?? '')}
                </div>
              </div>
            </section>`
          )}
        </div>
        <div class="give-ways__how" data-reveal>
          <div class="give-how">
            <h3 class="give-how__title">${icon('landmark')} ${give.cheque.title}</h3>
            <dl class="give-bank">
              <div><dt>Payable to</dt><dd>${give.cheque.payee}</dd></div>
              <div><dt>Bank</dt><dd>${give.cheque.bank}</dd></div>
              <div><dt>Account number</dt><dd>${give.cheque.account}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>

    <section class="section give-faq" aria-labelledby="faq-title">
      <div class="container container--narrow">
        <div class="section-head" data-reveal>
          <p class="eyebrow">FAQ</p>
          <h2 id="faq-title">${give.faqTitle}</h2>
        </div>
        ${faq({
          name: 'give-faq',
          items: give.faq.map((/** @type {any} */ q) => ({ question: stripDraft(q.question), answer: isKnown(q.answer) ? q.answer : give.faqPending })),
        })}
      </div>
    </section>`;
}
