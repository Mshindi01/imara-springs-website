// @ts-check
import { html } from '../lib/html.mjs';
import { isKnown, stripDraft } from '../lib/format.mjs';
import { icon } from './icon.mjs';
import { img } from './figure.mjs';

/** @typedef {import('../lib/types.mjs').BuildContext} BuildContext */
/**
 * @typedef {{ id: string, name: string, text?: string, photo?: string | null, sample?: boolean,
 *   members: { name: string, role?: string }[] }} Team
 *   A branch team (locations.json "teams"): Advisory (like elders) or Pastorate (the
 *   pastoral team). One wide team photo, not individual profiles.
 */

/**
 * A team as one WIDE photo card (branch pages): the photo with the team's name over it
 * and how many people are in it. Tapping it opens a wide modal: the photo across the
 * top, the team name, a line about it, and the list of people with their roles.
 * Without JS the list shows under the card instead ("dialog" module).
 * @param {BuildContext} ctx
 * @param {Team} t
 * @param {{ idPrefix: string, headingTag?: 'h3' | 'h4' }} opts
 */
export function teamCard(ctx, t, { idPrefix, headingTag = 'h3' }) {
  const id = `${idPrefix}-${t.id}`;
  const photo = t.photo ?? 'church-family';
  const count = t.members.length;
  const list = html`<ul class="team-list" role="list">
    ${t.members.map(
      (m) => html`<li class="team-list__item">
        <span class="team-list__name">${m.name}</span>
        ${isKnown(m.role) ? html`<span class="team-list__role">${m.role}</span>` : ''}
      </li>`
    )}
  </ul>`;
  const title = headingTag === 'h4' ? html`<h4 class="team-card__name">${t.name}</h4>` : html`<h3 class="team-card__name">${t.name}</h3>`;

  return html`<article class="team-card" data-dialog-trigger>
    <div class="team-card__media">${img(ctx, photo, { decorative: true, sizes: '(min-width: 900px) 580px, 100vw' })}</div>
    <div class="team-card__overlay">
      ${t.sample ? html`<p><span class="chip chip--sample">Sample</span></p>` : ''}
      ${title}
      <p class="team-card__count">${icon('users')} ${count} ${count === 1 ? 'person' : 'people'}</p>
      <button type="button" class="team-card__open" data-dialog-open="${id}" aria-haspopup="dialog" hidden>
        See the team${icon('arrow-right')}<span class="sr-only">: ${t.name}</span>
      </button>
    </div>
    <div class="team-card__fallback" data-dialog-fallback="${id}">
      ${isKnown(t.text) ? html`<p>${stripDraft(t.text ?? '')}</p>` : ''}
      ${list}
    </div>
    <dialog class="modal modal--team" id="${id}" aria-labelledby="${id}-title">
      <div class="team-modal">
        <button type="button" class="modal__close team-modal__close" data-dialog-close autofocus>${icon('x')}<span class="sr-only">Close</span></button>
        <div class="team-modal__photo">${img(ctx, photo, { decorative: true, sizes: '(min-width: 900px) 1000px, 100vw' })}</div>
        <div class="team-modal__body">
          <div class="team-modal__head">
            ${t.sample ? html`<p><span class="chip chip--sample">Sample</span></p>` : ''}
            <h2 class="modal__title team-modal__title" id="${id}-title">${t.name}</h2>
            ${isKnown(t.text) ? html`<p class="team-modal__text">${stripDraft(t.text ?? '')}</p>` : ''}
          </div>
          ${list}
        </div>
      </div>
    </dialog>
  </article>`;
}
