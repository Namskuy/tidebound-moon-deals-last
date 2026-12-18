// The sixteen Prismfall creatures: four suits, four tiers each.
// Keywords: Rush strikes at once, Mend heals your hero, Pierce spills
// excess damage to the enemy hero, Aegis negates the first hit taken.

export const CARDS = [
  // Ember — triangle — burns Thorn
  { id: 'cinder-imp', suit: 'ember', tier: 1, name: 'Cinder Imp', cost: 1, atk: 2, hp: 2, keyword: 'Rush' },
  { id: 'magma-hound', suit: 'ember', tier: 2, name: 'Magma Hound', cost: 2, atk: 3, hp: 3, keyword: 'Pierce' },
  { id: 'pyre-dancer', suit: 'ember', tier: 3, name: 'Pyre Dancer', cost: 3, atk: 4, hp: 4, keyword: 'Rush' },
  { id: 'sunforge-titan', suit: 'ember', tier: 4, name: 'Sunforge Titan', cost: 5, atk: 7, hp: 7, keyword: 'Pierce' },
  // Thorn — diamond — grounds Bolt
  { id: 'briar-sprite', suit: 'thorn', tier: 1, name: 'Briar Sprite', cost: 1, atk: 1, hp: 3, keyword: 'Mend' },
  { id: 'antler-warden', suit: 'thorn', tier: 2, name: 'Antler Warden', cost: 2, atk: 2, hp: 5, keyword: 'Aegis' },
  { id: 'venom-bloom', suit: 'thorn', tier: 3, name: 'Venom Bloom', cost: 3, atk: 5, hp: 3, keyword: 'Pierce' },
  { id: 'elderheart', suit: 'thorn', tier: 4, name: 'Elderheart', cost: 5, atk: 5, hp: 9, keyword: 'Mend' },
  // Bolt — star — shatters Tide
  { id: 'spark-fox', suit: 'bolt', tier: 1, name: 'Spark Fox', cost: 1, atk: 2, hp: 1, keyword: 'Rush' },
  { id: 'storm-herald', suit: 'bolt', tier: 2, name: 'Storm Herald', cost: 2, atk: 3, hp: 2, keyword: 'Rush' },
  { id: 'thunder-monk', suit: 'bolt', tier: 3, name: 'Thunder Monk', cost: 3, atk: 4, hp: 5, keyword: 'Aegis' },
  { id: 'skybreaker', suit: 'bolt', tier: 4, name: 'Skybreaker', cost: 5, atk: 8, hp: 6, keyword: 'Pierce' },
  // Tide — droplet — douses Ember
  { id: 'bubble-sprite', suit: 'tide', tier: 1, name: 'Bubble Sprite', cost: 1, atk: 1, hp: 3, keyword: 'Mend' },
  { id: 'reef-lancer', suit: 'tide', tier: 2, name: 'Reef Lancer', cost: 2, atk: 3, hp: 4, keyword: 'Aegis' },
  { id: 'mist-serpent', suit: 'tide', tier: 3, name: 'Mist Serpent', cost: 3, atk: 4, hp: 5, keyword: 'Pierce' },
  { id: 'abyss-leviathan', suit: 'tide', tier: 4, name: 'Abyss Leviathan', cost: 5, atk: 6, hp: 8, keyword: 'Aegis' },
];

export const KEYWORD_TEXT = {
  Rush: 'Strikes the moment it lands',
  Mend: 'Heals your hero for 3',
  Pierce: 'Excess damage hits the hero',
  Aegis: 'Negates the first hit taken',
};

export function cardById(id) {
  return CARDS.find((c) => c.id === id);
}

// A 20-card deck: every creature once, plus a second copy of each
// cheap tier so early turns always have a real choice.
export function buildDeckIds() {
  const ids = CARDS.map((c) => c.id);
  for (const c of CARDS) if (c.tier <= 1) ids.push(c.id);
  return ids;
}
