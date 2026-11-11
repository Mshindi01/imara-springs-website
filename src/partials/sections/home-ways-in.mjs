// @ts-check
import { waysInCards } from '../hero.mjs';

/**
 * 2 · Ways in: four cards overlapping the hero's bottom edge, revealed with a stagger.
 * @param {import('../../lib/types.mjs').BuildContext} _ctx
 * @param {any} s  home.json section "ways-in"
 */
export function homeWaysIn(_ctx, s) {
  return waysInCards(s.items);
}
