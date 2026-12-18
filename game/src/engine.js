// PRISMFALL rules engine: pure state, no drawing. Three lanes, mana
// that grows each turn, Resonance combos for chaining one suit, and
// a counter cycle worth +2 damage. Combat resolves all lanes at once
// after the Warden plays its telegraphed intent.

import { WARDENS, counters } from './config.js';
import { buildDeckIds, cardById } from './card-data.js';
import { makeRng, shuffle } from './rng.js';
import { chooseIntent } from './ai.js';

let uid = 1;
function makeUnit(cardId, bonus = 0) {
  const c = cardById(cardId);
  return { uid: uid++, cardId, suit: c.suit, name: c.name, keyword: c.keyword,
    atk: c.atk + bonus, hp: c.hp + bonus, maxHp: c.hp + bonus,
    aegis: c.keyword === 'Aegis', bonus };
}

export function newMatch(seed = 7, wardenIndex = 0) {
  const rng = makeRng(seed);
  const warden = WARDENS[Math.min(wardenIndex, WARDENS.length - 1)];
  const state = {
    rng, wardenIndex, warden,
    screen: 'battle', turn: 1, manaCap: 3, mana: 3,
    playerHp: 20, playerMaxHp: 20,
    enemyHp: warden.hp, enemyMaxHp: warden.hp,
    playerDeck: shuffle(rng, buildDeckIds()),
    enemyDeck: shuffle(rng, buildDeckIds()),
    playerHand: [], enemyHand: [],
    playerLanes: [null, null, null],
    enemyLanes: [null, null, null],
    intent: null, suitsPlayed: [], resonance: 0,
    log: 'Read the Warden\u2019s intent. Counter it!',
    events: [], over: null, stats: { played: 0, counters: 0, combos: 0, damage: 0 },
  };
  for (let i = 0; i < 5; i++) draw(state, 'player');
  for (let i = 0; i < 5; i++) draw(state, 'enemy');
  setIntent(state);
  return state;
}

// From turn 3 the Warden telegraphs TWO plays; both are shown, so
// the read stays fair while the pressure keeps up with your mana.
export function setIntent(state) {
  state.intent = chooseIntent(state, state.rng);
  state.intent2 = null;
  if (state.turn >= 3 && state.intent) {
    const spent = cardById(state.intent.cardId).cost;
    state.intent2 = chooseIntent(state, state.rng, {
      lane: state.intent.lane, cardId: state.intent.cardId,
      budget: state.manaCap + 2 - spent,
    });
  }
}

export function draw(state, side) {
  const deck = side === 'player' ? state.playerDeck : state.enemyDeck;
  const hand = side === 'player' ? state.playerHand : state.enemyHand;
  if (!deck.length || hand.length >= 7) return null;
  const id = deck.pop();
  hand.push(id);
  return id;
}

export function canPlay(state, handIndex, lane) {
  if (state.over || lane < 0 || lane > 2) return false;
  const id = state.playerHand[handIndex];
  if (!id || state.playerLanes[lane]) return false;
  return cardById(id).cost <= state.mana;
}

// Play a hand card into a lane. Chaining the same suit in one turn
// builds Resonance: the chained card enters +2/+2.
export function playCard(state, handIndex, lane) {
  if (!canPlay(state, handIndex, lane)) return false;
  const [id] = state.playerHand.splice(handIndex, 1);
  const card = cardById(id);
  state.mana -= card.cost;
  const chained = state.suitsPlayed.includes(card.suit);
  const bonus = chained ? 2 : 0;
  if (chained) { state.resonance++; state.stats.combos++; }
  state.suitsPlayed.push(card.suit);
  const unit = makeUnit(id, bonus);
  state.playerLanes[lane] = unit;
  state.stats.played++;
  state.events.push({ type: 'play', side: 'player', lane, cardId: id, bonus });
  if (bonus) state.log = `RESONANCE! ${card.name} enters +2/+2.`;
  else state.log = `${card.name} takes the ${['left', 'center', 'right'][lane]} lane.`;
  if (card.keyword === 'Mend') heal(state, 'player', 3);
  if (card.keyword === 'Rush') strike(state, 'player', lane);
  checkOver(state);
  return true;
}

function heal(state, side, amount) {
  if (side === 'player') state.playerHp = Math.min(state.playerMaxHp, state.playerHp + amount);
  else state.enemyHp = Math.min(state.enemyMaxHp, state.enemyHp + amount);
  state.events.push({ type: 'heal', side, amount });
}

// One unit hits whatever faces it: the opposing unit (counter suit
// adds +2, Pierce spills over) or the hero behind an empty lane.
export function strike(state, side, lane) {
  const mine = (side === 'player' ? state.playerLanes : state.enemyLanes)[lane];
  if (!mine) return;
  const foeLanes = side === 'player' ? state.enemyLanes : state.playerLanes;
  const foe = foeLanes[lane];
  if (!foe) {
    damageHero(state, side === 'player' ? 'enemy' : 'player', mine.atk, lane);
    state.events.push({ type: 'face', side, lane, amount: mine.atk });
    return;
  }
  const counter = counters(mine.suit, foe.suit);
  let dmg = mine.atk + (counter ? 2 : 0);
  if (counter && side === 'player') state.stats.counters++;
  if (foe.aegis) {
    foe.aegis = false; dmg = 0;
    state.events.push({ type: 'aegis', side, lane });
  }
  const excess = Math.max(0, dmg - foe.hp);
  foe.hp -= dmg;
  state.events.push({ type: 'hit', side, lane, amount: dmg, counter });
  if (foe.hp <= 0) {
    foeLanes[lane] = null;
    state.events.push({ type: 'death', side: side === 'player' ? 'enemy' : 'player', lane });
    if (mine.keyword === 'Pierce' && excess > 0) {
      damageHero(state, side === 'player' ? 'enemy' : 'player', excess, lane);
    }
  }
}

function damageHero(state, side, amount, lane) {
  if (side === 'player') state.playerHp -= amount;
  else { state.enemyHp -= amount; state.stats.damage += amount; }
  state.events.push({ type: 'heroHit', side, lane, amount });
}

// End your turn: the Warden plays its telegraphed card, then every
// lane clashes at once, then a fresh turn begins with more mana.
export function endTurn(state) {
  if (state.over) return;
  for (const intent of [state.intent, state.intent2]) {
    if (!intent || state.enemyLanes[intent.lane]) continue;
    const { cardId, lane } = intent;
    const at = state.enemyHand.indexOf(cardId);
    if (at >= 0) state.enemyHand.splice(at, 1);
    const unit = makeUnit(cardId);
    state.enemyLanes[lane] = unit;
    state.events.push({ type: 'play', side: 'enemy', lane, cardId, bonus: 0 });
    state.log = `${state.warden.name} plays ${unit.name} as foretold.`;
    if (unit.keyword === 'Mend') heal(state, 'enemy', 3);
    if (unit.keyword === 'Rush') strike(state, 'enemy', lane);
    draw(state, 'enemy');
  }
  // Simultaneous clash: snapshot attackers so trades are fair.
  const attackers = [];
  for (let lane = 0; lane < 3; lane++) {
    if (state.playerLanes[lane]) attackers.push(['player', lane]);
    if (state.enemyLanes[lane]) attackers.push(['enemy', lane]);
  }
  for (const [side, lane] of attackers) {
    const lanes = side === 'player' ? state.playerLanes : state.enemyLanes;
    if (lanes[lane]) strike(state, side, lane);
  }
  checkOver(state);
  if (state.over) return;
  state.turn++;
  state.manaCap = Math.min(10, state.manaCap + 1);
  state.mana = state.manaCap;
  state.suitsPlayed = [];
  state.resonance = 0;
  draw(state, 'player');
  setIntent(state);
  state.log = state.intent
    ? `Turn ${state.turn}. The Warden will play ${cardById(state.intent.cardId).name} ${['left', 'center', 'right'][state.intent.lane]}.`
    : `Turn ${state.turn}. The Warden hesitates\u2026`;
  state.events.push({ type: 'turn', turn: state.turn });
}

function checkOver(state) {
  if (state.enemyHp <= 0) state.over = 'win';
  else if (state.playerHp <= 0) state.over = 'loss';
}
