// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { url } from '../lib/url.mjs';
import { icon } from './icon.mjs';

/**
 * Filter chips (aria-pressed). ui/chips.js shows the items in `target` whose
 * data-<key> matches the pressed chip ("all" always matches). Without JS the
 * chips stay hidden and every item shows.
 *  mode "filter" (default): show every matching item
 *  mode "swap": exactly one item at a time, crossfading in place (target needs data-stack)
 * @param {{ label: string, key: string, target: string, items: { value: string, label: string }[], initial?: string, mode?: 'filter' | 'swap' }} props
 */
export function chips({ label, key, target, items, initial, mode = 'filter' }) {
  const first = initial ?? items[0]?.value;
  return html`<div class="chips" role="group" aria-label="${label}" data-chips data-key="${key}" data-target="${target}" data-mode="${mode}"${initial ? html` data-initial="${initial}"` : ''} hidden>
    ${items.map(
      (c) => html`<button type="button" class="chip-button" data-value="${c.value}" aria-pressed="${c.value === first ? 'true' : 'false'}">${c.label}</button>`
    )}
  </div>`;
}

/**
 * Tabs. Without JS: every panel shows, each under its own heading (CSS hides the tab bar).
 * With JS (ui/tabs.js): an ARIA tablist with arrow keys, Home/End.
 * @param {{ id: string, label: string, headingTag?: 'h2' | 'h3', tabs: { id: string, label: string, content: unknown, anchor?: string }[] }} props
 *   anchor: use this as the panel id, so /page/#anchor deep-links to the tab
 */
export function tabs({ id, label, headingTag = 'h3', tabs: items }) {
  return html`<div class="tabs" data-tabs id="${id}">
    <div class="tabs__list" role="tablist" aria-label="${label}">
      ${items.map(
        (t, i) => html`<button type="button" role="tab" class="tabs__tab" id="${id}-tab-${t.id}" aria-controls="${t.anchor ?? `${id}-panel-${t.id}`}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">${t.label}</button>`
      )}
    </div>
    ${items.map(
      (t) => html`<section class="tabs__panel" id="${t.anchor ?? `${id}-panel-${t.id}`}" aria-labelledby="${id}-heading-${t.id}">
        ${headingTag === 'h2'
          ? html`<h2 class="tabs__heading" id="${id}-heading-${t.id}">${t.label}</h2>`
          : html`<h3 class="tabs__heading" id="${id}-heading-${t.id}">${t.label}</h3>`}
        ${t.content}
      </section>`
    )}
  </div>`;
}

/**
 * FAQ: native <details>, styled, with a smooth open where supported.
 * @param {{ items: { question: string, answer: unknown }[], name?: string }} props
 */
export function faq({ items, name }) {
  return html`<div class="faq">
    ${items.map(
      (q) => html`<details${attrs({ class: 'faq__item', name: name ?? null })}>
        <summary class="faq__q"><span>${q.question}</span>${icon('chevron-down', { className: 'faq__icon' })}</summary>
        <div class="faq__a">${typeof q.answer === 'string' ? html`<p>${q.answer}</p>` : q.answer}</div>
      </details>`
    )}
  </div>`;
}

/**
 * Breadcrumbs. The last item is the current page.
 * @param {{ label: string, href?: string }[]} items
 * @param {{ label?: string }} [opts] landmark label (must be unique on the page)
 */
export function breadcrumbs(items, { label = 'Breadcrumb' } = {}) {
  return html`<nav class="breadcrumbs" aria-label="${label}">
    <ol role="list">
      ${items.map((item, i) =>
        i === items.length - 1
          ? html`<li><span aria-current="page">${item.label}</span></li>`
          : html`<li><a href="${url(item.href ?? '/')}">${i === 0 ? html`${icon('home')}<span>${item.label}</span>` : item.label}</a>${icon('chevron-right', { className: 'breadcrumbs__sep' })}</li>`
      )}
    </ol>
  </nav>`;
}
