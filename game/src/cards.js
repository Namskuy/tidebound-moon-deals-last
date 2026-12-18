// TIDEBOUND card definitions: four original suits, ranks, rivals.
// Suits are the ferrymen's suits — Lantern, Tide, Reed, Star — plus the
// single Eclipse, a wild card that reverses the Moon Wheel.

export const SUITS = [
  { id: 'lantern', name: 'Lanterns', singular: 'Lantern', color: '#e8890c', deep: '#9a5606', glow: '#ffb84d' },
  { id: 'tide', name: 'Tides', singular: 'Tide', color: '#0e7c9c', deep: '#075a73', glow: '#39c2d7' },
  { id: 'reed', name: 'Reeds', singular: 'Reed', color: '#2e9e63', deep: '#1c6b41', glow: '#57c98a' },
  { id: 'star', name: 'Stars', singular: 'Star', color: '#6d5bd0', deep: '#463a94', glow: '#a794ff' },
];

export const RANKS = [
  { label: '2', value: 2, points: 0 },
  { label: '3', value: 3, points: 0 },
  { label: '4', value: 4, points: 0 },
  { label: '5', value: 5, points: 0 },
  { label: '6', value: 6, points: 0 },
  { label: '7', value: 7, points: 1 },
  { label: '8', value: 8, points: 1 },
  { label: '9', value: 9, points: 1 },
  { label: '10', value: 10, points: 2 },
  { label: 'J', value: 11, points: 2, title: 'Jack' },
  { label: 'Q', value: 12, points: 3, title: 'Queen' },
  { label: 'K', value: 13, points: 3, title: 'King' },
  { label: 'A', value: 14, points: 4, title: 'Ace' },
];

export function suitById(id) {
  return SUITS.find((s) => s.id === id) || SUITS[0];
}

export function cardName(card) {
  if (card.eclipse) return 'The Eclipse';
  const rank = RANKS.find((r) => r.value === card.value);
  const head = rank && rank.title ? rank.title : card.label;
  return `${head} of ${suitById(card.suit).name}`;
}

export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit.id}-${rank.label}`,
        suit: suit.id,
        label: rank.label,
        value: rank.value,
        points: rank.points,
        eclipse: false,
      });
    }
  }
  deck.push({ id: 'eclipse', suit: 'eclipse', label: '☾', value: 15, points: 0, eclipse: true });
  return deck;
}

// Deterministic seeded shuffle so screenshot stagings and tests are stable,
// while real matches seed from the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffledDeck(seed) {
  const deck = createDeck();
  const rand = mulberry32(seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function sortHand(hand, trumpId) {
  const order = new Map(SUITS.map((s, i) => [s.id, i]));
  return [...hand].sort((a, b) => {
    if (a.eclipse !== b.eclipse) return a.eclipse ? 1 : -1;
    const ta = a.suit === trumpId ? 0 : 1;
    const tb = b.suit === trumpId ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (order.get(a.suit) !== order.get(b.suit)) return order.get(a.suit) - order.get(b.suit);
    return b.value - a.value;
  });
}

export const RIVALS = [
  {
    id: 'pip',
    name: 'Pip',
    title: 'the Deck Mouse',
    species: 'mouse',
    skill: 0.35,
    cloak: '#3f7d5c',
    accent: '#ffb84d',
    lines: {
      start: 'First ferry of the night. Be gentle — I count on my whiskers.',
      winTrick: 'Ha! Even a mouse finds a lantern sometimes.',
      loseTrick: 'Ouch. The moon is not my friend tonight.',
      winMatch: 'The little mouse keeps the ferry! Again, again!',
      loseMatch: 'You row better than me. Take the next crossing.',
    },
  },
  {
    id: 'vesper',
    name: 'Madame Vesper',
    title: 'the Owl Cartomancer',
    species: 'owl',
    skill: 0.68,
    cloak: '#5b4a9e',
    accent: '#a794ff',
    lines: {
      start: 'I have already seen this hand, dear. Play it anyway.',
      winTrick: 'As the cards foretold.',
      loseTrick: 'Interesting. The future just blinked.',
      winMatch: 'The river keeps its secrets, and so do I.',
      loseMatch: 'A new reading, then. You may pass, ferryman.',
    },
  },
  {
    id: 'nocturne',
    name: 'Captain Nocturne',
    title: 'the Fox of the Last Ferry',
    species: 'fox',
    skill: 0.95,
    cloak: '#a83a32',
    accent: '#ff6b5e',
    lines: {
      start: 'Last ferry, last moon. Nobody crosses for free.',
      winTrick: 'The tide answers to me.',
      loseTrick: 'Bold. The wheel noticed that.',
      winMatch: 'The far bank stays mine tonight.',
      loseMatch: 'Well rowed. The last ferry is yours, Captain.',
    },
  },
];
