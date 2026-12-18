// TIDEBOUND rules engine — pure functions, no rendering, unit-testable.
//
// The twist: the Moon Wheel names a trump suit that rotates every trick
// in a visible order. Every fourth trick is a Low Moon, where the lowest
// card of the winning suit takes the trick instead of the highest.
// The Eclipse is wild, always takes the trick, scores nothing, and
// reverses the wheel's direction for the rest of the hand.

import { SUITS, shuffledDeck, sortHand } from './cards.js';

export const HAND_SIZE = 8;
export const MATCH_TARGET = 40;
export const STREAK_BONUS = 3;

export function trumpForTrick(wheel) {
  return SUITS[((wheel.index % 4) + 4) % 4].id;
}

export function isLowMoon(trickNumber) {
  return trickNumber % 4 === 3; // tricks 4 and 8 of a hand (0-based 3, 7)
}

export function newWheel(startIndex = 0) {
  return { index: startIndex, direction: 1 };
}

export function advanceWheel(wheel, eclipsePlayed) {
  return {
    index: wheel.index + wheel.direction * (eclipsePlayed ? -1 : 1),
    direction: eclipsePlayed ? -wheel.direction : wheel.direction,
  };
}

// Cards a player may legally play: follow the led suit if able.
// The Eclipse may always be played.
export function legalPlays(hand, ledCard) {
  if (!ledCard) return [...hand];
  if (ledCard.eclipse) return [...hand];
  const follow = hand.filter((c) => c.suit === ledCard.suit);
  if (follow.length === 0) return [...hand];
  return [...follow, ...hand.filter((c) => c.eclipse)];
}

// Strength of a card inside one trick. Higher wins, except on a Low Moon
// where the comparison inside the winning suit flips.
export function cardStrength(card, ledCard, trumpId) {
  if (card.eclipse) return 1000;
  if (card.suit === trumpId) return 500 + card.value;
  if (ledCard && card.suit === ledCard.suit) return 100 + card.value;
  if (!ledCard) return 100 + card.value;
  return card.value; // off-suit discard can never take the trick
}

export function trickWinner(leadCard, followCard, trumpId, lowMoon) {
  // Returns 'lead' or 'follow'.
  if (leadCard.eclipse) return 'lead';
  if (followCard.eclipse) return 'follow';
  const leadTrump = leadCard.suit === trumpId;
  const followTrump = followCard.suit === trumpId;
  if (leadTrump !== followTrump) return followTrump ? 'follow' : 'lead';
  if (!leadTrump && followCard.suit !== leadCard.suit) return 'lead';
  if (leadCard.value === followCard.value) return 'lead';
  const higherWins = !lowMoon;
  const followHigher = followCard.value > leadCard.value;
  return followHigher === higherWins ? 'follow' : 'lead';
}

export function trickPoints(cards) {
  return cards.reduce((sum, c) => sum + c.points, 0);
}

export function dealHand(seed, trumpId) {
  const deck = shuffledDeck(seed);
  const player = sortHand(deck.slice(0, HAND_SIZE), trumpId);
  const rival = sortHand(deck.slice(HAND_SIZE, HAND_SIZE * 2), trumpId);
  return { player, rival, deckCount: deck.length - HAND_SIZE * 2 };
}

// --- Rival AI -------------------------------------------------------------
// skill 0..1 blends random play (Pip) with wheel-aware play (Nocturne):
// saving trump for the trick where it becomes trump, dumping points on a
// lost trick only when forced, and timing the Eclipse to flip the wheel
// away from the player's strong suit.

export function aiChooseCard(hand, ledCard, ctx, rand = Math.random) {
  const legal = legalPlays(hand, ledCard);
  if (legal.length === 1) return legal[0];
  const { trumpId, nextTrumpId, lowMoon, skill, playerStreak } = ctx;

  if (rand() > skill) {
    // A weaker rival sometimes just plays something legal and hopeful.
    const plain = legal.filter((c) => !c.eclipse);
    return plain[Math.floor(rand() * plain.length)] || legal[0];
  }

  const byValue = [...legal].sort((a, b) => a.value - b.value);
  const eclipse = legal.find((c) => c.eclipse);

  if (!ledCard) {
    // Leading: prefer a high card of the current trump on a normal moon,
    // a low card on a Low Moon, and keep next trick's trump in reserve.
    const trumpCards = byValue.filter((c) => c.suit === trumpId);
    if (lowMoon) {
      const low = byValue.find((c) => !c.eclipse && c.suit !== nextTrumpId) || byValue[0];
      return low;
    }
    if (trumpCards.length && skill > 0.6) return trumpCards[trumpCards.length - 1];
    const safe = byValue.filter((c) => !c.eclipse && c.suit !== nextTrumpId && c.suit !== trumpId);
    if (safe.length) return safe[safe.length - 1];
    return byValue.find((c) => !c.eclipse) || byValue[0];
  }

  // Following: find the cheapest card that takes the trick.
  const winners = legal.filter(
    (c) => trickWinner(ledCard, c, trumpId, lowMoon) === 'follow',
  );
  const cheapWinners = winners
    .filter((c) => !c.eclipse)
    .sort((a, b) => a.points - b.points || a.value - b.value);

  const pot = trickPoints([ledCard]);
  const mustStopStreak = playerStreak >= 2;
  if (cheapWinners.length && (pot >= 2 || mustStopStreak || skill > 0.8)) {
    // Do not burn a card that becomes trump next trick for a cheap pot.
    const keep = cheapWinners.find((c) => c.suit !== nextTrumpId) || cheapWinners[0];
    return keep;
  }
  if (eclipse && (mustStopStreak || pot >= 4) && skill > 0.55) return eclipse;

  // Losing the trick: shed the least valuable card, preferring a suit
  // that is neither trump now nor trump next.
  const dumps = byValue.filter((c) => !c.eclipse);
  const safeDump = dumps.find((c) => c.suit !== trumpId && c.suit !== nextTrumpId);
  return safeDump || dumps[0] || legal[0];
}

export function matchWinner(playerScore, rivalScore, handsPlayed) {
  if (playerScore >= MATCH_TARGET || rivalScore >= MATCH_TARGET || handsPlayed >= 3) {
    if (playerScore === rivalScore) return null; // one more hand decides
    return playerScore > rivalScore ? 'player' : 'rival';
  }
  return null;
}
