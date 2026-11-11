// @ts-check
import { html, attrs } from '../lib/html.mjs';
import { icon } from './icon.mjs';

/**
 * Our own carousel (ui/carousel.js). Without JS it is a horizontally scrollable,
 * scroll-snapping row: every slide is reachable. JS adds prev/next, dots that widen,
 * a counter, keyboard and swipe.
 *  - mode "slide": the track scrolls (eased, 700ms)
 *  - mode "fade":  slides stack and crossfade (one visible at a time)
 * No autoplay.
 *
 * @param {{ id: string, label: string, slides: unknown[], mode?: 'slide' | 'fade', perView?: 1 | 2 | 3, className?: string }} props
 */
export function carousel({ id, label, slides, mode = 'slide', perView = 1, className }) {
  const total = slides.length;
  return html`<section${attrs({
    class: ['carousel', `carousel--${mode}`, className],
    id,
    'data-carousel': mode,
    'aria-roledescription': 'carousel',
    'aria-label': label,
    style: `--per-view: ${perView}`,
  })}>
    <div class="carousel__viewport">
      <div class="carousel__track" tabindex="0">
        ${slides.map(
          (slide, i) => html`<div class="carousel__slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">${slide}</div>`
        )}
      </div>
    </div>
    <div class="carousel__controls" hidden>
      <button type="button" class="carousel__arrow" data-dir="-1">${icon('chevron-left')}<span class="sr-only">Previous slide</span></button>
      <div class="carousel__dots">
        ${slides.map(
          (_, i) => html`<button type="button" class="carousel__dot" data-index="${i}" aria-label="Go to slide ${i + 1}"${i === 0 ? html` aria-current="true"` : ''}></button>`
        )}
      </div>
      <p class="carousel__counter" aria-live="polite"><span class="sr-only">Slide </span><span data-current>1</span> / ${total}</p>
      <button type="button" class="carousel__arrow" data-dir="1">${icon('chevron-right')}<span class="sr-only">Next slide</span></button>
    </div>
  </section>`;
}
