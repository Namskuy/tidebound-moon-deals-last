// The Warden's brain. Its next play is chosen openly at the start of
// your turn and telegraphed on screen — read the intent, counter it.

import { counters } from './config.js';
import { cardById } from './card-data.js';

// Score every affordable card in every lane; the Warden favours
// counter-suit kills, open lanes that threaten your hero, and
// bodies big enough to survive your unit's counterattack.
export function chooseIntent(state, rng, exclude = {}) {
  const mana = exclude.budget ?? state.manaCap;
  const affordable = state.enemyHand.filter(
    (id) => cardById(id).cost <= mana && id !== exclude.cardId);
  if (!affordable.length) return null;
  let best = null;
  for (const id of affordable) {
    const card = cardById(id);
    for (let lane = 0; lane < 3; lane++) {
      if (state.enemyLanes[lane] || lane === exclude.lane) continue;
      const yours = state.playerLanes[lane];
      let score = card.atk * 2 + card.hp + rng() * 2;
      if (yours) {
        const dmg = card.atk + (counters(card.suit, yours.suit) ? 2 : 0);
        if (dmg >= yours.hp) score += 14;               // a kill
        if (counters(card.suit, yours.suit)) score += 7; // counter read
        const back = yours.atk + (counters(yours.suit, card.suit) ? 2 : 0);
        if (back >= card.hp) score -= 6;                 // trades badly
      } else {
        score += 9;                                      // open lane: hero damage
        if (state.playerHp <= card.atk + 4) score += 16; // smells lethal
      }
      if (card.keyword === 'Rush') score += 3;
      if (!best || score > best.score) best = { cardId: id, lane, score };
    }
  }
  return best ? { cardId: best.cardId, lane: best.lane } : null;
}
