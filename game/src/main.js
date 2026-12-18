// PRISMFALL — Duel of the Shattered Sky.
// A three-lane tactical card duel: counter suits by colour and
// shape, chain Resonance combos, and read the Warden's telegraphed
// intent before it lands. Static files only, keyboard + mouse,
// synthesized Web Audio, no network.

import { LANES, ENEMY_SLOT_Y, PLAYER_SLOT_Y, CARD_W, CARD_H, UNIT_W, UNIT_H, SUITS } from './config.js';
import { cardById } from './card-data.js';
import { newMatch, playCard, endTurn } from './engine.js';
import { Effects, easeOutCubic, easeOutBack, clamp01 } from './effects.js';
import { drawBattle, drawTitle, drawEnd, drawHelp,
  END_TURN_RECT, PLAY_RECT, AGAIN_RECT, laneRect, handLayout } from './render.js';
import { attachInput, inRect } from './input.js';
import { unlockAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let screen = 'title'; // title | battle | win | loss
let state = null;
let wardenIndex = 0;
let showHelp = false;
let busyUntil = 0;
let clock = 0;
const fx = new Effects();
const ui = {
  selected: null, hoverCard: null, hoverLane: null, hoverEnd: false,
  hoverPlay: false, muted: false, enemyHurt: 0, playerHurt: 0,
  unitAnim: new Map(), flying: [],
};
const timeline = []; // {at, fn} scheduled animation beats

function schedule(delay, fn) { timeline.push({ at: clock + delay, fn }); }

function startMatch(index) {
  wardenIndex = index;
  state = newMatch(seed + index * 131, index);
  screen = 'battle';
  ui.selected = null;
  ui.unitAnim.clear();
  ui.flying = [];
  fx.floater(640, 360, `DUEL ${index + 1} — ${state.warden.name.toUpperCase()}`, '#ffcf5c', 40);
  sfx.turn();
}

// Turn engine events into slides, flips, lunges, bursts and sound.
function drainEvents(baseDelay = 0) {
  const events = state.events.splice(0);
  let delay = baseDelay;
  for (const ev of events) {
    const laneX = ev.lane != null ? LANES[ev.lane].x : 640;
    if (ev.type === 'play') {
      const toY = ev.side === 'player' ? PLAYER_SLOT_Y : ENEMY_SLOT_Y;
      const fromY = ev.side === 'player' ? 700 : 58;
      const fromX = ev.side === 'player' ? 640 : 1163;
      schedule(delay, () => {
        sfx.slide();
        const fly = { cardId: ev.cardId, x: fromX, y: fromY, w: CARD_W, h: CARD_H,
          rot: 0, flipX: 1, faceDown: ev.side === 'enemy', t0: clock, dur: 0.42,
          toX: laneX, toY };
        ui.flying.push(fly);
        schedule(0.42, () => {
          ui.flying = ui.flying.filter((f) => f !== fly);
          sfx.play();
          fx.burst(laneX, toY, SUITS[cardById(ev.cardId).suit].glow, 18, 210);
          if (ev.bonus) { sfx.resonance(); fx.floater(laneX, toY - 120, 'RESONANCE +2/+2', '#ffcf5c', 30); }
        });
      });
      delay += 0.5;
    } else if (ev.type === 'hit' || ev.type === 'face') {
      const fromY = ev.side === 'player' ? PLAYER_SLOT_Y : ENEMY_SLOT_Y;
      const toY = ev.side === 'player' ? ENEMY_SLOT_Y : PLAYER_SLOT_Y;
      schedule(delay, () => {
        const lanes = ev.side === 'player' ? state.playerLanes : state.enemyLanes;
        const unit = lanes[ev.lane];
        if (unit) {
          ui.unitAnim.set(unit.uid, { dy: (toY - fromY) * 0.34, scale: 1.1 });
          schedule(0.22, () => ui.unitAnim.delete(unit.uid));
        }
        sfx.hit();
        fx.shake(ev.counter ? 9 : 5);
        fx.burst(laneX, (fromY + toY) / 2, ev.counter ? '#ffcf5c' : '#ffffff', 24, 300);
        fx.floater(laneX, toY - 96, `-${ev.amount}`, ev.counter ? '#ffcf5c' : '#ffffff', ev.counter ? 44 : 36);
        if (ev.counter) { sfx.counter(); fx.floater(laneX, toY - 140, 'COUNTER!', '#ffcf5c', 30); }
      });
      delay += 0.34;
    } else if (ev.type === 'heroHit') {
      schedule(delay, () => {
        sfx.heroHit(); fx.shake(11);
        if (ev.side === 'enemy') {
          ui.enemyHurt = 1;
          fx.floater(118, 210, `-${ev.amount}`, '#ff4d6d', 46);
          fx.burst(118, 130, '#ff4d6d', 26, 280);
        } else {
          ui.playerHurt = 1;
          fx.floater(112, 560, `-${ev.amount}`, '#ff4d6d', 46);
          fx.burst(112, 660, '#ff4d6d', 26, 280);
        }
      });
      delay += 0.3;
    } else if (ev.type === 'death') {
      const y = ev.side === 'player' ? PLAYER_SLOT_Y : ENEMY_SLOT_Y;
      schedule(delay, () => { sfx.death(); fx.ring(laneX, y, '#ffffff'); fx.burst(laneX, y, '#b04dff', 30, 320); });
      delay += 0.25;
    } else if (ev.type === 'heal') {
      schedule(delay, () => {
        sfx.heal();
        fx.floater(ev.side === 'player' ? 112 : 118, ev.side === 'player' ? 560 : 210,
          `+${ev.amount}`, '#3ddc97', 36);
      });
    } else if (ev.type === 'aegis') {
      schedule(delay, () => fx.floater(laneX, 360, 'AEGIS!', '#8be9ff', 32));
    } else if (ev.type === 'turn') {
      schedule(delay, () => { sfx.flip(); sfx.turn(); });
    }
  }
  if (state.over) {
    schedule(delay + 0.35, () => {
      screen = state.over;
      if (state.over === 'win') {
        sfx.win(); fx.screenFlash('#ffcf5c');
        for (let i = 0; i < 5; i++) {
          schedule(i * 0.18, () => fx.burst(300 + i * 170, 240 + (i % 2) * 120,
            ['#ff5a36', '#22c55e', '#f5c518', '#14b8e6', '#b04dff'][i], 34, 340));
        }
      } else { sfx.loss(); fx.screenFlash('#ff4d6d'); }
    });
  }
  busyUntil = Math.max(busyUntil, clock + delay + 0.15);
  return delay;
}

function tryPlay(handIndex, lane) {
  if (!state || state.over || clock < busyUntil) return;
  if (playCard(state, handIndex, lane)) {
    ui.selected = null;
    drainEvents();
  } else {
    sfx.select();
  }
}

function doEndTurn() {
  if (!state || state.over || clock < busyUntil) return;
  ui.selected = null;
  endTurn(state);
  drainEvents(0.1);
}

function handIndexAt(p) {
  if (!state) return null;
  const layout = handLayout(state.playerHand.length);
  for (let i = layout.length - 1; i >= 0; i--) {
    const pos = layout[i];
    const lift = ui.selected === i ? 56 : ui.hoverCard === i ? 30 : 0;
    if (Math.abs(p.x - pos.x) <= CARD_W / 2 &&
        Math.abs(p.y - (pos.y - lift)) <= CARD_H / 2) return i;
  }
  return null;
}

function laneAt(p) {
  for (let lane = 0; lane < 3; lane++) if (inRect(p, laneRect(lane))) return lane;
  return null;
}

attachInput(canvas, {
  onMove(p) {
    if (screen === 'battle' && state) {
      ui.hoverCard = handIndexAt(p);
      ui.hoverLane = laneAt(p);
      ui.hoverEnd = inRect(p, END_TURN_RECT);
    } else if (screen === 'title') ui.hoverPlay = inRect(p, PLAY_RECT);
    else ui.hoverPlay = inRect(p, AGAIN_RECT);
  },
  onClick(p) {
    unlockAudio();
    if (showHelp) { showHelp = false; return; }
    if (screen === 'title') {
      if (inRect(p, PLAY_RECT)) startMatch(0);
      return;
    }
    if (screen === 'win' || screen === 'loss') {
      if (inRect(p, AGAIN_RECT)) {
        startMatch(screen === 'win' ? Math.min(2, wardenIndex + 1) : wardenIndex);
      }
      return;
    }
    if (!state || clock < busyUntil) return;
    if (inRect(p, END_TURN_RECT)) { doEndTurn(); return; }
    const hi = handIndexAt(p);
    if (hi !== null) {
      ui.selected = ui.selected === hi ? null : hi;
      sfx.select();
      return;
    }
    const lane = laneAt(p);
    if (lane !== null && ui.selected !== null) tryPlay(ui.selected, lane);
  },
  onKey(e) {
    unlockAudio();
    const key = e.key.toLowerCase();
    if (key === 'm') { ui.muted = toggleMute(); return; }
    if (key === 'h') { showHelp = !showHelp; return; }
    if (showHelp) { showHelp = false; return; }
    if (screen === 'title') {
      if (key === 'enter' || key === ' ') startMatch(0);
      return;
    }
    if (screen === 'win' || screen === 'loss') {
      if (key === 'enter' || key === ' ' || key === 'r') {
        startMatch(screen === 'win' ? Math.min(2, wardenIndex + 1) : wardenIndex);
      }
      return;
    }
    if (!state) return;
    if (key === 'r') { startMatch(wardenIndex); return; }
    if (key === ' ') { doEndTurn(); return; }
    if (key >= '1' && key <= '7') {
      const i = Number(key) - 1;
      if (i < state.playerHand.length) { ui.selected = i; sfx.select(); }
      return;
    }
    if (key === 'arrowleft' || key === 'arrowright') {
      const dir = key === 'arrowleft' ? -1 : 1;
      ui.hoverLane = Math.max(0, Math.min(2, (ui.hoverLane ?? 1) + dir));
      return;
    }
    if (key === 'enter' && ui.selected !== null) {
      tryPlay(ui.selected, ui.hoverLane ?? 1);
    }
    if (key === 'escape') ui.selected = null;
  },
});

// Deterministic staging for screenshots: real game states, frozen
// at the most readable moment. ?shot=cover|title|win|loss
function stageShot(name) {
  if (name === 'title') { screen = 'title'; return; }
  state = newMatch(seed, name === 'win' ? 2 : 1);
  screen = 'battle';
  if (name === 'cover') {
    state.turn = 6; state.manaCap = 8; state.mana = 5;
    state.playerHp = 14; state.enemyHp = 11;
    state.playerHand = ['pyre-dancer', 'mist-serpent', 'antler-warden', 'spark-fox', 'sunforge-titan'];
    state.enemyHand = ['cinder-imp', 'storm-herald', 'reef-lancer', 'venom-bloom'];
    const put = (lanes, lane, cardId, atk, hp, bonus = 0) => {
      const c = cardById(cardId);
      lanes[lane] = { uid: 900 + lane + (lanes === state.enemyLanes ? 10 : 0),
        cardId, suit: c.suit, name: c.name, keyword: c.keyword,
        atk, hp, maxHp: c.hp + bonus, aegis: c.keyword === 'Aegis', bonus };
    };
    put(state.enemyLanes, 0, 'magma-hound', 3, 3);
    put(state.playerLanes, 0, 'reef-lancer', 3, 4);       // Tide counters Ember
    put(state.enemyLanes, 2, 'thunder-monk', 4, 5);
    put(state.playerLanes, 2, 'venom-bloom', 7, 5, 2);   // Thorn counters Bolt, Resonance body
    state.intent = { cardId: 'skybreaker', lane: 1 };
    state.intent2 = { cardId: 'venom-bloom', lane: 0 };
    state.enemyHand.push('skybreaker');
    state.resonance = 1;
    state.suitsPlayed = ['thorn', 'thorn'];
    state.log = 'Skybreaker comes CENTER. Counter Bolt with Thorn!';
    ui.selected = 2;
    ui.hoverLane = 1;
    fx.floater(848, 358, '-7', '#ffffff', 42);
    for (let i = 0; i < 26; i++) {
      fx.particles.push({ x: 800 + (i * 53) % 110, y: 300 + (i * 37) % 90,
        vx: 0, vy: 0, life: 0.2, ttl: 1, size: 3 + (i % 4),
        color: ['#ffcf5c', '#a7f36d', '#ffffff'][i % 3], shape: 'shard', rot: i });
    }
  } else if (name === 'win' || name === 'loss') {
    state.turn = 9;
    state.stats = { played: 11, counters: 4, combos: 3, damage: 27 };
    if (name === 'win') { state.enemyHp = 0; state.playerHp = 9; state.over = 'win'; }
    else { state.playerHp = 0; state.enemyHp = 6; state.over = 'loss'; }
    screen = name;
    for (let i = 0; i < 40; i++) {
      fx.particles.push({ x: 200 + (i * 97) % 880, y: 120 + (i * 61) % 420,
        vx: 0, vy: 0, life: 0.25, ttl: 1, size: 3 + (i % 5),
        color: ['#ff5a36', '#22c55e', '#f5c518', '#14b8e6', '#b04dff'][i % 5],
        shape: 'shard', rot: i * 0.7 });
    }
  }
}
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const rawDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const dt = shot ? 0 : rawDt;
  clock += dt;
  const t = shot ? 2.4 : clock;
  for (let i = timeline.length - 1; i >= 0; i--) {
    if (clock >= timeline[i].at) { const { fn } = timeline[i]; timeline.splice(i, 1); fn(); }
  }
  for (const f of ui.flying) {
    const p = clamp01((clock - f.t0) / f.dur);
    const e = easeOutCubic(p);
    f.x = f.x + (f.toX - f.x) * Math.min(1, e * 0.35 + 0.12);
    f.y = f.y + (f.toY - f.y) * Math.min(1, e * 0.35 + 0.12);
    f.w = CARD_W + (UNIT_W - CARD_W) * e;
    f.h = CARD_H + (UNIT_H - CARD_H) * e;
    f.rot = Math.sin(p * Math.PI) * 0.14;
    f.flipX = Math.abs(Math.cos(p * Math.PI)) * 0.92 + 0.08; // flip mid-slide
    if (p > 0.5) f.faceDown = false;
    const s = easeOutBack(p);
    f.w *= 0.85 + 0.15 * s;
  }
  ui.enemyHurt = Math.max(0, ui.enemyHurt - dt * 2.2);
  ui.playerHurt = Math.max(0, ui.playerHurt - dt * 2.2);
  fx.update(dt);
  ctx.save();
  if (fx.shakeAmt > 0) {
    ctx.translate((Math.random() - 0.5) * fx.shakeAmt, (Math.random() - 0.5) * fx.shakeAmt);
  }
  if (screen === 'title') drawTitle(ctx, ui, t);
  else if (screen === 'battle' && state) drawBattle(ctx, state, ui, t);
  else if (state) drawEnd(ctx, state, ui, t, screen === 'win');
  fx.draw(ctx);
  ctx.restore();
  if (showHelp) drawHelp(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
