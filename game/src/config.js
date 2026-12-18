// PRISMFALL — shared layout, palette and the four countering suits.
// Every suit is told apart by colour AND shape, never by text alone:
// Ember triangle, Tide droplet, Thorn diamond, Bolt star. The counter
// cycle runs Ember > Thorn > Bolt > Tide > Ember (+2 damage).

export const W = 1280;
export const H = 800;

export const PALETTE = {
  skyTop: '#1b0f3d', skyMid: '#4a1660', horizon: '#c73e7e',
  arena: '#2a1454', arenaEdge: '#ffcf5c', ink: '#160a2e',
  parchment: '#fff6e3', gold: '#ffcf5c', danger: '#ff4d6d',
  good: '#3ddc97', text: '#fff6e3', dim: '#cdbcf5',
};

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', shape: 'triangle', beats: 'thorn',
    main: '#ff5a36', deep: '#8f1d12', light: '#ffb03a', glow: '#ffd23e' },
  thorn: { id: 'thorn', name: 'Thorn', shape: 'diamond', beats: 'bolt',
    main: '#22c55e', deep: '#0c5a2e', light: '#a7f36d', glow: '#d9ff7a' },
  bolt: { id: 'bolt', name: 'Bolt', shape: 'star', beats: 'tide',
    main: '#f5c518', deep: '#8a5a00', light: '#fff3a3', glow: '#ffffff' },
  tide: { id: 'tide', name: 'Tide', shape: 'droplet', beats: 'ember',
    main: '#14b8e6', deep: '#075a86', light: '#8be9ff', glow: '#c8f7ff' },
};
export const SUIT_ORDER = ['ember', 'thorn', 'bolt', 'tide'];

// Three lanes across the shattered-sky arena.
export const LANES = [
  { name: 'LEFT', x: 432, tint: '#ff5a36' },
  { name: 'CENTER', x: 640, tint: '#b04dff' },
  { name: 'RIGHT', x: 848, tint: '#14b8e6' },
];
export const LANE_W = 196;
export const ENEMY_SLOT_Y = 262;
export const PLAYER_SLOT_Y = 452;
export const CARD_W = 140;
export const CARD_H = 196;
export const UNIT_W = 118;
export const UNIT_H = 164;

export const WARDENS = [
  { name: 'Warden Vex', title: 'Keeper of the First Shard', hp: 20, hue: '#ff4d6d' },
  { name: 'Warden Mira', title: 'Oracle of the Split Sky', hp: 24, hue: '#b04dff' },
  { name: 'The Prism Sovereign', title: 'Last Light of the Shattered Sky', hp: 28, hue: '#ffcf5c' },
];

export function counters(attackerSuit, defenderSuit) {
  return SUITS[attackerSuit].beats === defenderSuit;
}
