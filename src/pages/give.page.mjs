// @ts-check
/*
 * Give (/give/): CONTENT §3 "Give", Willow-style. NO providers, paybills or payment
 * forms in Part A: "Ways to give" sends people to their branch's #give card.
 */
import { html } from '../lib/html.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from '../partials/icon.mjs';
import { button } from '../partials/button.mjs';
import { pageHero } from '../partials/page-hero.mjs';
import { faq } from '../partials/ui.mjs';
import { resourceCard } from '../partials/cards.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */

/** Icons for "Where your giving goes". */
const DESTINATION_ICONS = { branches: 'church', kisima: 'book-open', compassion: 'hand-heart', missions: 'compass' };

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.give;
  return { title: m.title, description: m.description, bodyClass: 'page-anchored', modules: ['read-out'] };
}

/** @param {BuildContext} ctx */
export function render(ctx) {
  const give = ctx.data.give;
  const verse = isKnown(give.why.verse.text);
  const policy = ctx.data.resources.resources.find((r) => r.id === give.financePolicyResource);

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

    <section class="section section--mist give-where" aria-labelledby="where-title">
      <div class="container">
        <div class="section-head" data-reveal>
          <p class="eyebrow">Your giving at work</p>
          <h2 id="where-title">${give.destinationsTitle}</h2>
        </div>
        <ul class="give-where__grid" role="list" data-reveal-stagger>
          ${give.destinations.map(
            (/** @type {any} */ d) => html`<li class="give-dest">
              <span class="give-dest__icon" aria-hidden="true">${icon(/** @type {any} */ (DESTINATION_ICONS)[d.id] ?? 'heart')}</span>
              <h3 class="give-dest__title">${d.title}</h3>
              <p class="give-dest__text">${isKnown(d.body) ? d.body : 'Details coming soon.'}</p>
            </li>`
          )}
        </ul>
        ${policy ? html`<div class="give-policy" data-reveal>${resourceCard(policy)}</div>` : ''}
      </div>
    </section>

    <section class="section section--deep give-ways" id="ways" aria-labelledby="ways-title">
      <div class="container split split--feature">
        <div class="stack" data-reveal>
          <p class="eyebrow eyebrow--on-dark">${give.ways.eyebrow}</p>
          <h2 id="ways-title">${give.ways.title}</h2>
        </div>
        <div class="stack" data-reveal style="--i: 1">
          <p class="give-ways__text">${give.ways.text}</p>
          <ul class="give-ways__buttons" role="list">
            ${ctx.data.locations.branches.map(
              (b) => html`<li>${button({ label: b.name, href: `/locations/${b.slug}/#give`, variant: 'outline-on-dark', iconName: 'hand-heart' })}</li>`
            )}
          </ul>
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
