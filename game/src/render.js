// Scene composition: lanes, HUD panels, the telegraphed intent,
// counter wheel, hand fan, and title / win / loss screens.
// The cover moment is a mid-clash board a judge can read in a second:
// big cards, big numerals, intent arrow, mana gems, both heroes.

import { W, H, PALETTE, SUITS, SUIT_ORDER, LANES, LANE_W,
  ENEMY_SLOT_Y, PLAYER_SLOT_Y, CARD_W, CARD_H, UNIT_W, UNIT_H, counters } from './config.js';
import { cardById, KEYWORD_TEXT } from './card-data.js';
import { drawBackground, drawWarden, drawKnight, drawSuitShape } from './art.js';
import { drawCard, roundRect } from './card-art.js';

export const END_TURN_RECT = { x: 1078, y: 470, w: 176, h: 62 };
export const PLAY_RECT = { x: 440, y: 596, w: 400, h: 72 };
export const AGAIN_RECT = { x: 460, y: 612, w: 360, h: 70 };

export function laneRect(lane) {
  return { x: LANES[lane].x - LANE_W / 2, y: 150, w: LANE_W, h: 420 };
}

export function handLayout(count) {
  const spacing = count <= 5 ? 130 : 110;
  const startX = 688 - ((count - 1) * spacing) / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: startX + i * spacing,
    y: 682 + Math.abs(i - (count - 1) / 2) * 8,
    rot: (i - (count - 1) / 2) * 0.045,
  }));
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(27,15,61,0.88)';
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,92,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '900 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, x + w / 2, y + 22);
  }
}

function heroBar(ctx, x, y, w, hp, maxHp, color, label) {
  ctx.fillStyle = 'rgba(10,4,28,0.8)';
  roundRect(ctx, x, y, w, 30, 15); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, color); g.addColorStop(1, PALETTE.gold);
  ctx.fillStyle = g;
  if (frac > 0) { roundRect(ctx, x + 3, y + 3, (w - 6) * frac, 24, 12); ctx.fill(); }
  ctx.strokeStyle = PALETTE.parchment; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 30, 15); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 4;
  ctx.fillText(`${label}  ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 16);
  ctx.shadowBlur = 0;
}

function counterWheel(ctx, cx, cy, t, highlightSuit) {
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 14.5px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COUNTER CYCLE +2', cx, cy - 86);
  const pos = SUIT_ORDER.map((id, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    return { id, x: cx + Math.cos(a) * 58, y: cy + Math.sin(a) * 58 };
  });
  for (let i = 0; i < 4; i++) {
    const from = pos[i], to = pos[(i + 1) % 4];
    const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
    const ang = Math.atan2(to.y - from.y, to.x - from.x);
    ctx.strokeStyle = 'rgba(255,246,227,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(from.x + Math.cos(ang) * 26, from.y + Math.sin(ang) * 26);
    ctx.lineTo(to.x - Math.cos(ang) * 30, to.y - Math.sin(ang) * 30);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -7); ctx.lineTo(-6, 7);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (const p of pos) {
    const suit = SUITS[p.id];
    const hot = highlightSuit === p.id;
    ctx.fillStyle = hot ? suit.glow : 'rgba(10,4,28,0.85)';
    ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 27 + Math.sin(t * 6) * 2 : 25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = suit.main; ctx.lineWidth = 3.5; ctx.stroke();
    drawSuitShape(ctx, p.id, p.x, p.y, 16, suit.main);
  }
  drawSuitShape(ctx, 'bolt', cx, cy, 13, PALETTE.gold);
}

function drawLane(ctx, state, lane, ui, t) {
  const L = LANES[lane];
  const x = L.x - LANE_W / 2;
  const selected = ui.selected !== null && ui.selected !== undefined;
  const targetable = selected && !state.playerLanes[lane];
  const hovered = ui.hoverLane === lane;
  // Slab with tinted glass, gold rim, chevrons pointing at the clash.
  const g = ctx.createLinearGradient(0, 150, 0, 570);
  g.addColorStop(0, 'rgba(27,15,61,0.55)');
  g.addColorStop(0.5, 'rgba(74,22,96,0.35)');
  g.addColorStop(1, 'rgba(27,15,61,0.6)');
  ctx.fillStyle = g;
  roundRect(ctx, x, 150, LANE_W, 420, 22); ctx.fill();
  ctx.strokeStyle = targetable ? (hovered ? '#ffffff' : PALETTE.gold) : 'rgba(255,246,227,0.35)';
  ctx.lineWidth = targetable ? (hovered ? 5 : 3.5) : 2;
  if (targetable && !hovered) ctx.setLineDash([10, 8]);
  roundRect(ctx, x, 150, LANE_W, 420, 22); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = L.tint;
  roundRect(ctx, L.x - 52, 158, 104, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${L.name} LANE`, L.x, 172);
  // Clash marker between the slots.
  const clashY = (ENEMY_SLOT_Y + PLAYER_SLOT_Y) / 2;
  ctx.save();
  ctx.translate(L.x, clashY);
  ctx.rotate(t * 0.7);
  ctx.fillStyle = 'rgba(255,207,92,0.9)';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(7, -8); ctx.lineTo(-7, -8);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Intent arrows rain on the lanes the Warden will play into.
  if (((state.intent && state.intent.lane === lane) ||
       (state.intent2 && state.intent2.lane === lane)) && !state.over) {
    const bob = Math.sin(t * 5) * 7;
    ctx.fillStyle = PALETTE.danger;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(L.x - 24, 196 + bob); ctx.lineTo(L.x + 24, 196 + bob);
    ctx.lineTo(L.x, 232 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Empty-slot ghosts.
  for (const [unit, y] of [[state.enemyLanes[lane], ENEMY_SLOT_Y],
                           [state.playerLanes[lane], PLAYER_SLOT_Y]]) {
    if (!unit) {
      ctx.strokeStyle = 'rgba(255,246,227,0.3)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 8]);
      roundRect(ctx, L.x - UNIT_W / 2, y - UNIT_H / 2, UNIT_W, UNIT_H, 14); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Units, with animation offsets supplied by main.
  const drawUnit = (unit, y, flip) => {
    if (!unit) return;
    const off = ui.unitAnim.get(unit.uid) || {};
    const countering = (() => {
      const foe = flip ? state.playerLanes[lane] : state.enemyLanes[lane];
      return foe && counters(unit.suit, foe.suit);
    })();
    if (countering) {
      ctx.save();
      ctx.globalAlpha = 0.55 + Math.sin(t * 6) * 0.2;
      ctx.strokeStyle = SUITS[unit.suit].glow; ctx.lineWidth = 5;
      roundRect(ctx, L.x - UNIT_W / 2 - 7, y - UNIT_H / 2 - 7, UNIT_W + 14, UNIT_H + 14, 18);
      ctx.stroke(); ctx.restore();
    }
    ctx.save();
    ctx.translate(L.x + (off.dx || 0), y + (off.dy || 0));
    const sc = off.scale || 1;
    ctx.scale(sc * (off.flipX || 1), sc);
    ctx.globalAlpha = off.alpha ?? 1;
    drawCard(ctx, cardById(unit.cardId), 0, 0, UNIT_W, UNIT_H, {
      atk: unit.atk, hp: unit.hp, aegis: unit.aegis, bonus: unit.bonus, t,
    });
    ctx.restore();
  };
  drawUnit(state.enemyLanes[lane], ENEMY_SLOT_Y, true);
  drawUnit(state.playerLanes[lane], PLAYER_SLOT_Y, false);
  const mine = state.playerLanes[lane], foe = state.enemyLanes[lane];
  if (mine && foe && (counters(mine.suit, foe.suit) || counters(foe.suit, mine.suit))) {
    const playerCounters = counters(mine.suit, foe.suit);
    ctx.fillStyle = playerCounters ? PALETTE.gold : PALETTE.danger;
    roundRect(ctx, L.x - 62, 346, 124, 24, 12); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = playerCounters ? PALETTE.ink : '#ffffff';
    ctx.font = '900 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(playerCounters ? 'COUNTER +2' : 'WARDEN +2', L.x, 359);
  }
}

function drawIntentPanel(ctx, state, t) {
  panel(ctx, 1062, 150, 202, 302, 'WARDEN WILL PLAY');
  if (!state.intent) {
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Warden', 1163, 290);
    ctx.fillText('hesitates\u2026', 1163, 318);
    return;
  }
  const card = cardById(state.intent.cardId);
  drawCard(ctx, card, 1163, 298, 112, 156, { t });
  const laneName = LANES[state.intent.lane].name;
  ctx.fillStyle = PALETTE.danger;
  roundRect(ctx, 1082, 390, 162, 36, 18); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`\u2192 ${laneName} LANE`, 1163, 409);
  if (state.intent2) {
    const second = cardById(state.intent2.cardId);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '800 14.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`then ${second.name} \u2192 ${LANES[state.intent2.lane].name}`, 1163, 440);
  }
}

function drawMana(ctx, state, t) {
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`MANA ${state.mana}/${state.manaCap}`, 150, 714);
  for (let i = 0; i < state.manaCap; i++) {
    const x = 162 + i * 25, y = 748;
    const full = i < state.mana;
    const g = ctx.createRadialGradient(x - 4, y - 6, 3, x, y, 17);
    if (full) {
      g.addColorStop(0, '#c8f7ff'); g.addColorStop(0.55, '#4361ee'); g.addColorStop(1, '#1b0f3d');
    } else {
      g.addColorStop(0, '#4a3a6b'); g.addColorStop(1, '#241243');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 15 + (full ? Math.sin(t * 3 + i) * 1.6 : 0));
    ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 15); ctx.lineTo(x - 11, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = full ? '#ffffff' : 'rgba(255,246,227,0.4)';
    ctx.lineWidth = 2; ctx.stroke();
  }

}

export function drawBattle(ctx, state, ui, t) {
  drawBackground(ctx, t);
  // Warden + enemy hand backs + HP.
  drawWarden(ctx, 118, 128, 0.82, t, state.warden.hue, ui.enemyHurt);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 5;
  ctx.fillText(state.warden.name.toUpperCase(), 196, 52);
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(state.warden.title, 196, 76);
  ctx.shadowBlur = 0;
  heroBar(ctx, 196, 92, 220, state.enemyHp, state.enemyMaxHp, PALETTE.danger, '\u2764');
  const backs = state.enemyHand.length;
  for (let i = 0; i < backs; i++) {
    const bx = 640 + (i - (backs - 1) / 2) * 58;
    drawCard(ctx, cardById('spark-fox'), bx, 58, 52, 74,
      { faceDown: true, rot: (i - (backs - 1) / 2) * 0.07 });
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`TURN ${state.turn}`, 1256, 46);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Deck ${state.playerDeck.length} \u00b7 H help \u00b7 M ${ui.muted ? 'unmute' : 'mute'}`, 1256, 72);

  for (let lane = 0; lane < 3; lane++) drawLane(ctx, state, lane, ui, t);

  // Left panel: counter wheel + resonance + log.
  panel(ctx, 14, 232, 202, 340);
  const selCard = ui.selected != null ? cardById(state.playerHand[ui.selected] || 'spark-fox') : null;
  counterWheel(ctx, 115, 342, t, selCard ? selCard.suit : null);
  ctx.fillStyle = state.resonance > 0 ? PALETTE.gold : PALETTE.dim;
  ctx.font = '900 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.resonance > 0 ? `RESONANCE \u00d7${state.resonance + 1}` : 'RESONANCE', 115, 448);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 13.5px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Chain one suit in a turn:', 115, 472);
  ctx.fillText('the next enters +2/+2', 115, 492);
  const logText = selCard
    ? `${selCard.name}: ${selCard.keyword} \u2014 ${KEYWORD_TEXT[selCard.keyword]}. Pick a lane!`
    : state.log;
  wrapText(ctx, logText, 115, 518, 176, 19, '#fff6e3', '700 14.5px "Trebuchet MS", Verdana, sans-serif');

  drawIntentPanel(ctx, state, t);

  // End turn button.
  const r = END_TURN_RECT;
  const eg = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  eg.addColorStop(0, ui.hoverEnd ? '#ffe29a' : PALETTE.gold);
  eg.addColorStop(1, '#e07b1f');
  ctx.fillStyle = eg;
  roundRect(ctx, r.x, r.y, r.w, r.h, 18); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 25px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('END TURN \u25b6', r.x + r.w / 2, r.y + r.h / 2 + 1);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Space \u00b7 then lanes clash', 1163, 556);

  // Knight + player HP + mana.
  drawKnight(ctx, 80, 676, 0.78, t, ui.playerHurt);
  heroBar(ctx, 148, 668, 196, state.playerHp, state.playerMaxHp, PALETTE.good, '\u2764 YOU');
  drawMana(ctx, state, t);

  // Player hand fan.
  const layout = handLayout(state.playerHand.length);
  state.playerHand.forEach((id, i) => {
    const card = cardById(id);
    const pos = layout[i];
    const isSel = ui.selected === i;
    const isHover = ui.hoverCard === i;
    const lift = isSel ? 56 : isHover ? 30 : 0;
    const affordable = card.cost <= state.mana && !state.over;
    drawCard(ctx, card, pos.x, pos.y - lift, CARD_W, CARD_H, {
      rot: isSel || isHover ? 0 : pos.rot,
      playable: affordable && !isSel,
      selected: isSel,
      dim: !affordable,
      t,
    });
    // Number key chip.
    ctx.fillStyle = isSel ? PALETTE.gold : 'rgba(10,4,28,0.85)';
    ctx.beginPath(); ctx.arc(pos.x, pos.y - lift - CARD_H / 2 + 2, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = isSel ? PALETTE.ink : '#ffffff';
    ctx.font = '900 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), pos.x, pos.y - lift - CARD_H / 2 + 3);
  });
  // Flying cards (slide/flip animations) on top.
  for (const f of ui.flying) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.flipX, 1);
    drawCard(ctx, cardById(f.cardId), 0, 0, f.w, f.h,
      { faceDown: f.faceDown, rot: f.rot, t });
    ctx.restore();
  }
}

export function wrapText(ctx, text, cx, y, maxW, lineH, color, font) {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, yy); yy += lineH; line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, cx, yy);
  return yy;
}

function bigTitle(ctx, text, y, size, fill) {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size * 0.16; ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(text, 640, y);
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, fill); g.addColorStop(1, '#b04dff');
  ctx.fillStyle = g;
  ctx.fillText(text, 640, y);
}

function bigButton(ctx, rect, label, hover) {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  g.addColorStop(0, hover ? '#ffe29a' : PALETTE.gold);
  g.addColorStop(1, '#e07b1f');
  ctx.fillStyle = g;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 22); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 32px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2);
}

export function drawTitle(ctx, ui, t) {
  drawBackground(ctx, t);
  drawWarden(ctx, 1062, 330, 1.55, t, '#ff4d6d');
  drawKnight(ctx, 218, 452, 1.5, t);
  bigTitle(ctx, 'PRISMFALL', 148, 118, PALETTE.gold);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
  ctx.fillText('DUEL OF THE SHATTERED SKY', 640, 228);
  ctx.shadowBlur = 0;
  // Four suit heroes fanned.
  const heroes = ['sunforge-titan', 'elderheart', 'skybreaker', 'abyss-leviathan'];
  heroes.forEach((id, i) => {
    const x = 640 + (i - 1.5) * 168;
    const y = 408 + Math.abs(i - 1.5) * 16 + Math.sin(t * 1.8 + i) * 5;
    drawCard(ctx, cardById(id), x, y, 158, 220, { rot: (i - 1.5) * 0.09, t });
  });
  ctx.fillStyle = 'rgba(10,4,28,0.82)';
  roundRect(ctx, 305, 544, 670, 44, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,92,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('3 lanes \u00b7 counter suits +2 \u00b7 read the Warden\u2019s intent \u00b7 chain Resonance', 640, 567);
  bigButton(ctx, PLAY_RECT, 'DUEL THE WARDEN \u25b6', ui.hoverPlay);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Click cards + lanes, or 1\u20137 select \u00b7 \u2190\u2192 lane \u00b7 Enter play \u00b7 Space end turn \u00b7 H help \u00b7 M mute', 640, 712);
  // Counter cycle strip.
  SUIT_ORDER.forEach((id, i) => {
    const x = 500 + i * 94;
    drawSuitShape(ctx, id, x, 756, 17, SUITS[id].main);
    if (i < 3) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = '900 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillText('\u25b6', x + 47, 757);
    }
  });
}

export function drawEnd(ctx, state, ui, t, won) {
  drawBackground(ctx, t);
  if (won) {
    drawKnight(ctx, 640, 352, 1.5, t);
    bigTitle(ctx, 'SKY REFORGED!', 118, 92, PALETTE.gold);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.warden.name} shatters into harmless light.`, 640, 196);
  } else {
    drawWarden(ctx, 640, 352, 1.45, t, state.warden.hue);
    bigTitle(ctx, 'THE SKY KEEPS YOU', 118, 84, '#ff8fb2');
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.warden.name} still holds the prism. Read the intent, counter harder.`, 640, 196);
  }
  const s = state.stats;
  panel(ctx, 390, 478, 500, 108, won ? 'DUEL WON' : 'DUEL LOST');
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Turns ${state.turn} \u00b7 Cards played ${s.played} \u00b7 Counter hits ${s.counters}`, 640, 528);
  ctx.fillText(`Resonance combos ${s.combos} \u00b7 Hero damage dealt ${s.damage}`, 640, 558);
  const label = won
    ? (state.wardenIndex >= 2 ? 'DUEL AGAIN \u25b6' : 'NEXT WARDEN \u25b6')
    : 'TRY AGAIN \u25b6';
  bigButton(ctx, AGAIN_RECT, label, ui.hoverPlay);
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,4,28,0.78)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 110, 700, 580, 'HOW TO DUEL');
  const lines = [
    ['GOAL', 'Drop the Warden to 0 health before your hero falls.'],
    ['LANES', 'Three lanes. One creature per side per lane. After your'],
    ['', 'turn, every lane clashes at once; an empty lane lets'],
    ['', 'the creature hit the hero behind it.'],
    ['INTENT', 'The Warden\u2019s next card and lane are shown openly.'],
    ['', 'Play the counter suit into that lane for +2 damage.'],
    ['COUNTER', 'Ember \u25b2 burns Thorn \u25c6 grounds Bolt \u2605 shatters'],
    ['', 'Tide \u25cf douses Ember. Colour and shape both tell.'],
    ['RESONANCE', 'Chain two cards of one suit in a turn: the second'],
    ['', 'enters +2/+2. Mana grows by 1 every turn.'],
    ['KEYWORDS', 'Rush strikes at once \u00b7 Mend heals 3 \u00b7 Pierce spills'],
    ['', 'excess to the hero \u00b7 Aegis negates the first hit.'],
    ['CONTROLS', 'Click card, click lane. Or 1\u20137, \u2190\u2192, Enter.'],
    ['', 'Space ends turn \u00b7 H help \u00b7 M mute \u00b7 R restart.'],
  ];
  ctx.textBaseline = 'middle';
  lines.forEach(([k, v], i) => {
    const y = 178 + i * 35;
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '900 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(k, 340, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(v, 500, y);
  });
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press H or click anywhere to close', 640, 662);
}
