// @ts-check
/*
 * About (/about/): CONTENT §3 "About". Three tabs (History · Vision & Mission ·
 * Statement of Faith) so the page stays short. The nav's /about/#history and
 * /about/#vision open the right tab (ui/tabs.js). Without JS the three panels stack.
 */
import { html } from '../../lib/html.mjs';
import { url } from '../../lib/url.mjs';
import { isKnown, stripDraft } from '../../lib/format.mjs';
import { icon } from '../../partials/icon.mjs';
import { pageHero } from '../../partials/page-hero.mjs';
import { tabs } from '../../partials/ui.mjs';
import { historyTimeline } from '../../partials/history-timeline.mjs';
import { readOut } from '../../partials/word-reveal.mjs';
import { resourceCard } from '../../partials/cards.mjs';
import { sampleLabels } from '../../lib/samples.mjs';

/** @typedef {import('../../lib/types.mjs').BuildContext} BuildContext */

/** @param {BuildContext} ctx */
export function meta(ctx) {
  const { meta: m } = ctx.data.about;
  return { title: m.title, description: m.description, bodyClass: 'page-anchored', modules: ['read-out', 'tabs', 'timeline', 'dialog'] };
}

/** Icons for the three values, in order (Christ Centered · People Focused · Mission Driven). */
const VALUE_ICONS = ['heart', 'users', 'compass'];

/** @param {string} text */
const pending = (text) => html`<p class="about-pending">${icon('clock')} ${text}</p>`;

/** @param {BuildContext} ctx */
export function render(ctx) {
  const { hero, history, vision, faith } = ctx.data.about;
  const faithDoc = ctx.data.resources.resources.find((r) => r.id === faith.resource);

  const historyPanel = html`<div class="stack">
    ${isKnown(history.intro) ? html`<p class="about-lead">${history.intro}</p>` : ''}
    ${history.note ? html`<p class="tl-note">${history.note}</p>` : ''}
    ${history.milestones.length ? historyTimeline(ctx, history) : pending(history.pending)}
    ${sampleLabels() && history.milestones.some((/** @type {any} */ m) => m.sample)
      ? html`<p class="people-note">${icon('info')} These are sample moments showing how our story will be told. The real history (years, photos and stories) will replace them.</p>`
      : ''}
  </div>`;

  // Who we are (from the Ministry Philosophy): the statement, the rallying call, the
  // three values and Vision 2030.
  const visionPanel = html`<div class="stack">
    <div class="vm-grid">
      <article class="vm-card vm-card--vision">
        <p class="eyebrow eyebrow--on-dark">${vision.whoLabel}</p>
        ${readOut('p', vision.who, { className: 'vm-card__statement' })}
      </article>
      <article class="vm-card vm-card--mission">
        <p class="eyebrow">${vision.callLabel}</p>
        <p class="vm-card__statement">${vision.call}</p>
      </article>
    </div>
    <div class="values-block">
      <h3 class="values__title"><span class="eyebrow">What we value</span>${vision.valuesTitle}</h3>
      <ul class="values" role="list">
        ${vision.values.map((/** @type {{ title: string, text: string }} */ v, i) => html`<li class="value">
          <span class="value__icon" aria-hidden="true">${icon(VALUE_ICONS[i] ?? 'heart')}</span>
          <span class="value__name">${v.title}</span>
          <span class="value__text">${v.text}</span>
        </li>`)}
      </ul>
    </div>
    <p class="vm-goal"><span class="eyebrow eyebrow--on-dark">${vision.goalLabel}</span> <strong>${vision.goal}</strong></p>
  </div>`;

  const faithPanel = html`<div class="faith">
    ${faith.summary.length
      ? html`<ul class="faith__list" role="list">${faith.summary.map((/** @type {string} */ s) => html`<li>${icon('check')}<span>${s}</span></li>`)}</ul>`
      : pending(faith.pending)}
    ${faithDoc ? resourceCard(faithDoc, { headingTag: 'h4' }) : ''}
  </div>`;

  return html`${pageHero({
      eyebrow: hero.eyebrow,
      title: hero.title,
      lead: hero.lead,
      crumbs: [{ label: 'Home', href: '/' }, { label: 'About' }],
    })}
    <section class="section about-tabs" aria-label="About Imara Springs">
      <div class="container">
        ${tabs({
          id: 'about',
          label: 'About Imara Springs',
          headingTag: 'h2',
          tabs: [
            { id: 'history', anchor: 'history', label: history.title, content: historyPanel },
            { id: 'vision', anchor: 'vision', label: vision.title, content: visionPanel },
            { id: 'faith', anchor: 'faith', label: faith.title, content: faithPanel },
          ],
        })}
      </div>
    </section>
    <section class="section section--mist about-more" aria-labelledby="about-more-title">
      <div class="container">
        <h2 class="sr-only" id="about-more-title">More about us</h2>
        <ul class="about-more__grid" role="list" data-reveal-stagger>
          <li>${moreCard('/about/our-people/', 'users', 'Our people', 'Lead pastors, elders and executive pastors.')}</li>
          <li>${moreCard('/about/resources/', 'file-text', 'Resources', 'Our constitution, policies and Statement of Faith.')}</li>
          <li>${moreCard('/stories/', 'heart', 'Stories & Socials', stripDraft('Stories of changed lives.'))}</li>
        </ul>
      </div>
    </section>`;
}

/** @param {string} href @param {string} iconName @param {string} title @param {string} text */
function moreCard(href, iconName, title, text) {
  return html`<article class="card more-card">
    <span class="more-card__icon" aria-hidden="true">${icon(iconName)}</span>
    <h3 class="card__title"><a class="card__link" href="${url(href)}">${title}</a></h3>
    <p class="card__text">${text}</p>
    ${icon('arrow-right', { className: 'more-card__arrow' })}
  </article>`;
}
