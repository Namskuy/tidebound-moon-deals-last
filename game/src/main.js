// TIDEBOUND — The Moon Deals Last
// A trick-taking card duel on a night ferry. The Moon Wheel rotates the
// trump suit every trick; every fourth trick is a Low Moon (lowest card
// wins); the Eclipse is wild and reverses the wheel. Beat three ferryman
// rivals in a row to take the last ferry.
//
// Mouse: click a glowing card. Keys: 1-8 or arrows + Enter to play,
// Space to continue, H help, P pause, M mute, R restart match.

import { RIVALS, SUITS, suitById, cardName, sortHand } from './cards.js';
import {
  HAND_SIZE, MATCH_TARGET, STREAK_BONUS, trumpForTrick, isLowMoon,
  newWheel, advanceWheel, legalPlays, trickWinner, trickPoints,
  dealHand, aiChooseCard, matchWinner,
} from './engine.js';
import {
  PALETTE, roundRect, drawSuitIcon, drawCardFace, drawCardBack,
  drawMoonWheel, drawRival, drawScene, drawLanternScore, drawPanel, drawButton,
} from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const W = 1280;
const H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 7);

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

const game = {
  screen: 'title', // title | table | handEnd | win | loss
  rivalIndex: 0,
  rival: RIVALS[0],
  playerScore: 0,
  rivalScore: 0,
  handNumber: 1,
  trick: 0,
  wheel: newWheel(0),
  playerHand: [],
  rivalHand: [],
  leader: 'player',
  ledCard: null,
  ledBy: null,
  followCard: null,
  followBy: null,
  awaiting: null, // 'player' | 'rival' | 'resolve' | 'anim'
  timer: 0,
  playerStreak: 0,
  rivalStreak: 0,
  tricksWon: { player: 0, rival: 0 },
  message: '',
  speech: '',
  speechUntil: 0,
  mood: 'idle',
  selected: 0,
  hover: -1,
  hoverButton: '',
  paused: false,
  help: false,
  anims: [],
  particles: [],
  floaters: [],
  dealAnim: 0,
  lastTrickText: '',
  champion: false,
};

let clock = SHOT ? 2.35 : 0;
let lastFrame = performance.now();
let mouse = { x: -99, y: -99 };
let cardRects = [];
let buttons = [];

function say(text, seconds = 3.2) {
  game.speech = text;
  game.speechUntil = clock + seconds;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function burst(x, y, colors, count = 26, speed = 190) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    game.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70,
      life: 0, ttl: 0.7 + Math.random() * 0.7,
      size: 2.5 + Math.random() * 4,
      color: colors[i % colors.length],
      shape: i % 4 === 0 ? 'star' : 'dot',
    });
  }
}

function floater(x, y, text, color = '#ffd98a', size = 30) {
  game.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.5 });
}

// --- Match flow --------------------------------------------------------------

function startMatch(rivalIndex) {
  game.rivalIndex = rivalIndex;
  game.rival = RIVALS[rivalIndex];
  game.playerScore = 0;
  game.rivalScore = 0;
  game.handNumber = 1;
  game.champion = false;
  startHand();
  say(game.rival.lines.start, 4.5);
  announce(`Match against ${game.rival.name}. First to ${MATCH_TARGET} lanterns.`);
}

function startHand() {
  const seed = SHOT ? SEED * 1000 + game.handNumber : (Date.now() % 100000000) + game.handNumber * 7919;
  game.wheel = newWheel((game.handNumber + game.rivalIndex) % 4);
  const trumpId = trumpForTrick(game.wheel);
  const dealt = dealHand(seed, trumpId);
  game.playerHand = dealt.player;
  game.rivalHand = dealt.rival;
  game.trick = 0;
  game.leader = game.handNumber % 2 === 1 ? 'player' : 'rival';
  game.ledCard = null; game.followCard = null;
  game.playerStreak = 0; game.rivalStreak = 0;
  game.tricksWon = { player: 0, rival: 0 };
  game.screen = 'table';
  game.dealAnim = 0;
  game.selected = 0;
  game.message = game.leader === 'player'
    ? 'You lead. The wheel names the trump — plan for its next turn.'
    : `${game.rival.name} leads. Follow suit if you can.`;
  sfx.deal();
  beginTurn();
}

function currentTrump() { return trumpForTrick(game.wheel); }
function nextTrump() {
  return SUITS[(((game.wheel.index + game.wheel.direction) % 4) + 4) % 4].id;
}
function lowMoon() { return isLowMoon(game.trick); }

function beginTurn() {
  if (game.playerHand.length === 0 && game.rivalHand.length === 0) return;
  const turn = game.ledCard ? other(game.ledBy) : game.leader;
  game.awaiting = turn;
  game.timer = turn === 'rival' ? 0.85 : 0;
  if (turn === 'player') {
    const legal = legalPlays(game.playerHand, game.ledCard);
    const idx = game.playerHand.findIndex((c) => legal.includes(c));
    game.selected = Math.max(0, idx);
  }
}

function other(who) { return who === 'player' ? 'rival' : 'player'; }

function playCard(who, card) {
  const hand = who === 'player' ? game.playerHand : game.rivalHand;
  const idx = hand.findIndex((c) => c.id === card.id);
  if (idx < 0) return;
  hand.splice(idx, 1);
  const from = who === 'player'
    ? playerCardPos(idx, hand.length + 1)
    : rivalCardPos(idx, hand.length + 1);
  const to = who === 'player' ? { x: 790, y: 428, rot: 0.1 } : { x: 492, y: 372, rot: -0.12 };
  game.anims.push({
    card, faceUp: true, x: from.x, y: from.y, rot: from.rot,
    tx: to.x, ty: to.y, trot: to.rot, t: 0, dur: 0.42, squash: true,
  });
  if (card.eclipse) {
    sfx.eclipse();
    floater(640, 250, 'ECLIPSE — THE WHEEL REVERSES', '#ffd98a', 30);
    burst(640, 372, ['#ffd98a', '#a794ff', '#fff3d6'], 34, 240);
  } else {
    sfx.playCard();
  }
  if (!game.ledCard) {
    game.ledCard = card;
    game.ledBy = who;
    game.message = who === 'player'
      ? `${cardName(card)} led. ${game.rival.name} must answer.`
      : `${game.rival.name} leads ${cardName(card)}. Follow suit if you can.`;
  } else {
    game.followCard = card;
    game.followBy = who;
  }
  announce(`${who === 'player' ? 'You play' : `${game.rival.name} plays`} ${cardName(card)}.`);
  if (game.followCard) {
    game.awaiting = 'resolve';
    game.timer = 1.05;
  } else {
    beginTurn();
  }
}

function resolveTrick() {
  const trumpId = currentTrump();
  const winnerSide = trickWinner(game.ledCard, game.followCard, trumpId, lowMoon());
  const winner = winnerSide === 'lead' ? game.ledBy : game.followBy;
  const points = trickPoints([game.ledCard, game.followCard]);
  game.tricksWon[winner] += 1;
  let bonus = 0;
  if (winner === 'player') {
    game.playerStreak += 1; game.rivalStreak = 0;
    if (game.playerStreak % 3 === 0) bonus = STREAK_BONUS;
    game.playerScore += points + bonus;
    game.mood = 'lose';
    sfx.winTrick(game.playerStreak);
    if (bonus) { sfx.streak(); floater(640, 300, `LANTERN STREAK +${bonus}`, '#ffb84d', 34); }
    floater(790, 330, `+${points + bonus}`, '#ffd98a', 32);
    burst(790, 428, ['#ffb84d', '#ffd98a', '#57c98a'], 24, 200);
    if (Math.random() < 0.45) say(game.rival.lines.loseTrick, 2.4);
  } else {
    game.rivalStreak += 1; game.playerStreak = 0;
    if (game.rivalStreak % 3 === 0) bonus = STREAK_BONUS;
    game.rivalScore += points + bonus;
    game.mood = 'win';
    sfx.loseTrick();
    floater(492, 280, `+${points + bonus}`, '#ff9d94', 32);
    burst(492, 372, ['#ff6b5e', '#ffb84d', '#a794ff'], 20, 180);
    if (Math.random() < 0.45) say(game.rival.lines.winTrick, 2.4);
  }
  const eclipsePlayed = game.ledCard.eclipse || game.followCard.eclipse;
  game.lastTrickText = `${winner === 'player' ? 'You take' : `${game.rival.name} takes`} the trick · +${points + bonus} lanterns`;
  game.message = game.lastTrickText + (lowMoon() ? ' (Low Moon: lowest card won)' : '');
  announce(game.message);
  // collect animation toward the winner
  const collectTo = winner === 'player' ? { x: 150, y: 700 } : { x: 1130, y: 120 };
  for (const [card, pos] of [[game.ledCard, game.ledBy], [game.followCard, game.followBy]]) {
    const from = pos === 'player' ? { x: 790, y: 428, rot: 0.1 } : { x: 492, y: 372, rot: -0.12 };
    game.anims.push({
      card, faceUp: true, x: from.x, y: from.y, rot: from.rot,
      tx: collectTo.x, ty: collectTo.y, trot: 0.4, t: -0.35, dur: 0.55, shrink: true,
    });
  }
  game.ledCard = null; game.followCard = null; game.ledBy = null; game.followBy = null;
  game.leader = winner;
  game.trick += 1;
  game.wheel = advanceWheel(game.wheel, eclipsePlayed);
  game.playerHand = sortHand(game.playerHand, currentTrump());
  game.awaiting = 'anim';
  game.timer = 0.75;
}

function afterTrick() {
  game.mood = 'idle';
  if (game.trick >= HAND_SIZE || game.playerHand.length === 0) {
    endHand();
    return;
  }
  game.message = game.leader === 'player'
    ? `Trick ${game.trick + 1}: you lead. Trump is now ${suitById(currentTrump()).name}${lowMoon() ? ' — LOW MOON, lowest wins!' : ''}.`
    : `Trick ${game.trick + 1}: ${game.rival.name} leads. Trump is now ${suitById(currentTrump()).name}${lowMoon() ? ' — LOW MOON, lowest wins!' : ''}.`;
  beginTurn();
}

function endHand() {
  const winner = matchWinner(game.playerScore, game.rivalScore, game.handNumber);
  if (winner === 'player') {
    game.screen = 'win';
    game.champion = game.rivalIndex >= RIVALS.length - 1;
    game.mood = 'lose';
    sfx.winMatch();
    say(game.rival.lines.loseMatch, 6);
    burst(640, 330, ['#ffb84d', '#ffd98a', '#57c98a', '#39c2d7'], 90, 320);
    announce(`You beat ${game.rival.name} ${game.playerScore} to ${game.rivalScore}.`);
  } else if (winner === 'rival') {
    game.screen = 'loss';
    game.mood = 'win';
    sfx.loseMatch();
    say(game.rival.lines.winMatch, 6);
    announce(`${game.rival.name} wins ${game.rivalScore} to ${game.playerScore}.`);
  } else {
    game.screen = 'handEnd';
    announce(`Hand over. You ${game.playerScore}, ${game.rival.name} ${game.rivalScore}.`);
  }
}

function rivalMove() {
  const card = aiChooseCard(game.rivalHand, game.ledCard, {
    trumpId: currentTrump(),
    nextTrumpId: nextTrump(),
    lowMoon: lowMoon(),
    skill: game.rival.skill,
    playerStreak: game.playerStreak,
  });
  playCard('rival', card);
}

function tryPlayPlayer(index) {
  if (game.screen !== 'table' || game.awaiting !== 'player' || game.paused || game.help) return;
  const card = game.playerHand[index];
  if (!card) return;
  const legal = legalPlays(game.playerHand, game.ledCard);
  if (!legal.includes(card)) {
    sfx.denied();
    game.message = `You must follow ${suitById(game.ledCard.suit).name} — or play the Eclipse.`;
    floater(640, 560, `FOLLOW ${suitById(game.ledCard.suit).name.toUpperCase()}`, '#ff9d94', 24);
    return;
  }
  playCard('player', card);
}

// --- Layout ------------------------------------------------------------------

function playerCardPos(i, count) {
  const spacing = count > 6 ? 99 : count > 5 ? 114 : 130;
  const totalW = spacing * (count - 1);
  const x = 640 - totalW / 2 + i * spacing;
  const arc = Math.abs(i - (count - 1) / 2);
  return { x, y: 672 + arc * arc * 2.6, rot: (i - (count - 1) / 2) * 0.045 };
}

function rivalCardPos(i, count) {
  const spacing = count > 6 ? 64 : 72;
  const totalW = spacing * (count - 1);
  const x = 640 - totalW / 2 + i * spacing;
  const arc = Math.abs(i - (count - 1) / 2);
  return { x, y: 132 - arc * arc * 1.4, rot: (i - (count - 1) / 2) * -0.05 };
}

// --- Drawing -----------------------------------------------------------------

function text(str, x, y, size, color = PALETTE.cream, weight = 700, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSpeech(bx = 238, by = 196) {
  if (!game.speech || clock > game.speechUntil) return;
  const words = game.speech.split(' ');
  const lines = [];
  let line = '';
  ctx.font = 'italic 600 19px Georgia, serif';
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > 300 && line) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  const w = 336; const h = 34 + lines.length * 24;
  const x = bx; const y = by;
  drawPanel(ctx, x, y, w, h, 'rgba(255,243,214,0.96)');
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 18); ctx.lineTo(x - 14, y + 34); ctx.lineTo(x + 30, y + 44);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,243,214,0.96)'; ctx.fill();
  lines.forEach((l, i) => text(l, x + w / 2, y + 28 + i * 24, 19, PALETTE.ink, 600));
}

function drawSidePanels() {
  const trump = suitById(currentTrump());
  const next = suitById(nextTrump());
  drawPanel(ctx, 26, 300, 214, 196);
  text('MOON TRUMP', 133, 326, 17, '#ffd98a', 900);
  drawSuitIcon(ctx, trump.id, 84, 376, 66);
  text(trump.name, 158, 362, 27, PALETTE.cream, 900);
  text(lowMoon() ? 'LOW MOON!' : 'highest wins', 158, 392, 17, lowMoon() ? '#a794ff' : '#b9c4e8', 800);
  ctx.strokeStyle = 'rgba(255,217,138,0.4)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(44, 420); ctx.lineTo(222, 420); ctx.stroke();
  drawSuitIcon(ctx, next.id, 70, 452, 38);
  text(`next: ${next.name}`, 158, 452, 19, '#b9c4e8', 700);
  if (game.wheel.direction < 0) text('wheel reversed ☾', 133, 480, 15, '#ffd98a', 700);

  drawPanel(ctx, 1040, 300, 214, 196);
  text(`TRICK ${Math.min(game.trick + 1, HAND_SIZE)} / ${HAND_SIZE}`, 1147, 326, 19, '#ffd98a', 900);
  text(`Hand ${game.handNumber} · first to ${MATCH_TARGET}`, 1147, 354, 16, '#b9c4e8', 700);
  text(`Tricks  you ${game.tricksWon.player} — ${game.tricksWon.rival} ${game.rival.name.split(' ').pop()}`, 1147, 382, 17, PALETTE.cream, 700);
  const streak = Math.max(game.playerStreak, game.rivalStreak);
  text(streak >= 2 ? 'LANTERN STREAK!' : 'win 3 tricks in a row', 1147, 420, 16, streak >= 2 ? '#ffb84d' : '#b9c4e8', 800);
  for (let i = 0; i < 3; i++) {
    const on = i < (game.playerStreak || game.rivalStreak);
    drawSuitIcon(ctx, 'lantern', 1107 + i * 40, 456, on ? 34 : 28, on ? '#ffb84d' : '#5a6285');
  }
}

function drawTableScreen() {
  drawScene(ctx, W, H, clock);
  // rival portrait + name plate
  drawRival(ctx, game.rival, 150, 150, 1.02, clock, game.mood);
  drawPanel(ctx, 52, 252, 196, 40, 'rgba(13,18,48,0.78)');
  text(`${game.rival.name}`, 150, 266, 19, PALETTE.cream, 900);
  text(game.rival.title, 150, 284, 13, '#b9c4e8', 600);
  drawLanternScore(ctx, 1246, 58, game.rivalScore, MATCH_TARGET, game.rival.name.toUpperCase(), '#ff6b5e', true);
  drawLanternScore(ctx, 34, 736, game.playerScore, MATCH_TARGET, 'YOU', '#ffb84d', false);

  // rival hand (backs)
  const dealP = clamp01(game.dealAnim);
  game.rivalHand.forEach((card, i) => {
    const pos = rivalCardPos(i, game.rivalHand.length);
    const p = easeOut(clamp01(dealP * 1.6 - i * 0.07));
    const x = 640 + (pos.x - 640) * p;
    const y = 372 + (pos.y - 372) * p;
    drawCardBack(ctx, x, y, 84, 120, pos.rot * p);
  });
  text(`${game.rivalHand.length} cards`, 640, 212, 15, 'rgba(255,248,231,0.75)', 700);

  drawSidePanels();
  drawMoonWheel(ctx, 640, 386, 97, game.wheel, game.trick, clock);
  text(suitById(currentTrump()).name.toUpperCase(), 640, 512, 21, '#ffd98a', 900);
  if (lowMoon()) text('☾ LOW MOON — LOWEST WINS ☾', 640, 538, 18, '#c9bbff', 900);

  // played cards
  const played = [];
  if (game.ledCard) played.push([game.ledCard, game.ledBy]);
  if (game.followCard) played.push([game.followCard, game.followBy]);
  for (const [card, who] of played) {
    if (game.anims.some((a) => a.card.id === card.id && a.t < 1)) continue;
    const pos = who === 'player' ? { x: 790, y: 428, rot: 0.1 } : { x: 492, y: 372, rot: -0.12 };
    drawCardFace(ctx, card, pos.x, pos.y, 124, 176, {
      rot: pos.rot, trump: card.suit === currentTrump(), glowPulse: clock * 4,
    });
    text(who === 'player' ? 'YOU' : game.rival.name.toUpperCase(), pos.x, pos.y + 104, 16, '#ffd98a', 900);
  }

  drawSpeech();
  // deck stack and won-trick pile resting on the felt
  drawCardBack(ctx, 322, 452, 62, 90, -0.16);
  drawCardBack(ctx, 328, 446, 62, 90, -0.08);
  text('deck', 325, 508, 14, 'rgba(255,248,231,0.8)', 700);
  if (game.tricksWon.player + game.tricksWon.rival > 0) {
    drawCardBack(ctx, 958, 452, 62, 90, 0.14);
    drawCardBack(ctx, 952, 446, 62, 90, 0.06);
    text('tricks won', 955, 508, 14, 'rgba(255,248,231,0.8)', 700);
  }

  // message ribbon
  if (game.message) {
    ctx.font = '700 20px Georgia, serif';
    const w = Math.min(860, ctx.measureText(game.message).width + 52);
    drawPanel(ctx, 640 - w / 2, 556, w, 40, 'rgba(13,18,48,0.8)');
    text(game.message, 640, 577, 20, PALETTE.cream, 700);
  }

  // player hand
  cardRects = [];
  const legal = game.awaiting === 'player' ? legalPlays(game.playerHand, game.ledCard) : [];
  game.playerHand.forEach((card, i) => {
    const pos = playerCardPos(i, game.playerHand.length);
    const p = easeOut(clamp01(dealP * 1.6 - i * 0.07));
    const x = 640 + (pos.x - 640) * p;
    const y = 430 + (pos.y - 430) * p;
    const isLegal = legal.includes(card);
    const lift = (game.hover === i || (game.awaiting === 'player' && game.selected === i)) ? 26 : 0;
    drawCardFace(ctx, card, x, y, 124, 176, {
      rot: pos.rot * p,
      trump: card.suit === currentTrump(),
      dim: game.awaiting === 'player' && !isLegal,
      lift,
      selected: game.awaiting === 'player' && game.selected === i,
      glowPulse: clock * 4 + i,
    });
    cardRects.push({ x: x - 62, y: y - 88 - lift, w: 124, h: 176, index: i });
    if (game.awaiting === 'player') {
      text(String(i + 1), x, y + 104, 15, isLegal ? '#ffd98a' : 'rgba(255,248,231,0.4)', 900);
    }
  });

  drawAnimsAndParticles();
  text('Click a card · 1-8 / ←→ + Enter · H help · P pause · M mute', 640, 782, 15, 'rgba(255,248,231,0.65)', 600);
}

function drawAnimsAndParticles() {
  for (const a of game.anims) {
    if (a.t < 0) continue;
    const p = easeInOut(clamp01(a.t));
    const x = a.x + (a.tx - a.x) * p;
    const y = a.y + (a.ty - a.y) * p - Math.sin(p * Math.PI) * 46;
    const rot = a.rot + (a.trot - a.rot) * p;
    const scale = a.shrink ? 1 - p * 0.55 : 1;
    const squash = a.squash ? 1 + Math.sin(p * Math.PI) * 0.06 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * squash, scale / squash);
    ctx.translate(-x, -y);
    drawCardFace(ctx, a.card, x, y, 124, 176, { rot, trump: a.card.suit === currentTrump(), glowPulse: clock * 4 });
    ctx.restore();
  }
  for (const p of game.particles) {
    const a = 1 - p.life / p.ttl;
    ctx.globalAlpha = a;
    if (p.shape === 'star') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? p.size * 1.8 : p.size * 0.6;
        const ang = (i / 8) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color; ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  for (const f of game.floaters) {
    const a = 1 - f.life / f.ttl;
    ctx.globalAlpha = a;
    text(f.text, f.x, f.y - f.life * 44, f.size, f.color, 900);
  }
  ctx.globalAlpha = 1;
}

function addButton(id, x, y, w, h, label, primary = true) {
  const hover = mouse.x > x - w / 2 && mouse.x < x + w / 2 && mouse.y > y - h / 2 && mouse.y < y + h / 2;
  buttons.push({ id, x, y, w, h });
  drawButton(ctx, x, y, w, h, label, { hover, primary });
  return hover;
}

function drawTitle() {
  drawScene(ctx, W, H, clock, { titleMode: true });
  // ferry table silhouette with fanned hero cards
  drawSceneTableHint();
  text('TIDEBOUND', 640, 128, 96, '#fff3d6', 900);
  text('— THE MOON DEALS LAST —', 640, 186, 27, '#ffd98a', 800);
  text('A trick-taking duel on the night ferry. The Moon Wheel turns the trump', 640, 228, 21, PALETTE.cream, 600);
  text('every trick — save the right suit for the moon that is coming.', 640, 256, 21, PALETTE.cream, 600);
  // hero fan of the four suits + eclipse
  const hero = [
    { id: 'h1', suit: 'lantern', label: 'A', value: 14, points: 4, eclipse: false },
    { id: 'h2', suit: 'tide', label: 'Q', value: 12, points: 3, eclipse: false },
    { id: 'eclipse', suit: 'eclipse', label: '☾', value: 15, points: 0, eclipse: true },
    { id: 'h3', suit: 'reed', label: 'K', value: 13, points: 3, eclipse: false },
    { id: 'h4', suit: 'star', label: 'J', value: 11, points: 2, eclipse: false },
  ];
  hero.forEach((card, i) => {
    const x = 640 + (i - 2) * 128;
    const y = 432 + Math.abs(i - 2) * 16 + Math.sin(clock * 1.6 + i) * 4;
    drawCardFace(ctx, card, x, y, 132, 188, {
      rot: (i - 2) * 0.11, trump: i === 2, glowPulse: clock * 4,
    });
  });
  // three rivals waiting
  RIVALS.forEach((rival, i) => {
    const x = 270 + i * 370;
    drawRival(ctx, rival, x, 672, 0.62, clock + i * 1.3, 'idle');
    text(rival.name, x, 756, 19, PALETTE.cream, 900);
    text(rival.title, x, 778, 14, '#b9c4e8', 600);
  });
  addButton('start', 640, 582, 330, 62, '▶  BOARD THE FERRY');
  drawAnimsAndParticles();
}

function drawSceneTableHint() {
  // a low table edge so the hero fan sits somewhere
  ctx.beginPath();
  ctx.ellipse(640, 560, 430, 92, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(13,74,69,0.88)';
  ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,217,138,0.45)'; ctx.stroke();
}

function drawEndScreen(win) {
  drawScene(ctx, W, H, clock);
  drawMoonWheel(ctx, 300, 520, 74, game.wheel, game.trick, clock);
  drawRival(ctx, game.rival, 300, 320, 1.42, clock, win ? 'lose' : 'win');
  drawPanel(ctx, 520, 168, 640, 430, 'rgba(13,18,48,0.9)');
  if (win && game.champion) {
    text('☾ CHAMPION OF THE LAST FERRY ☾', 840, 228, 29, '#ffd98a', 900);
    text('Pip, Madame Vesper and Captain Nocturne all yield.', 840, 272, 21, PALETTE.cream, 600);
    text('The far bank lights its lanterns for you.', 840, 302, 21, PALETTE.cream, 600);
  } else if (win) {
    text('YOU WIN THE CROSSING', 840, 228, 40, '#ffd98a', 900);
    text(`${game.rival.name} bows and rows you onward.`, 840, 272, 21, PALETTE.cream, 600);
  } else {
    text('THE RIVER KEEPS YOU', 840, 228, 40, '#ff9d94', 900);
    text(`${game.rival.name} keeps the far bank tonight.`, 840, 272, 21, PALETTE.cream, 600);
    text('Watch the wheel: trump turns every trick,', 840, 302, 20, '#b9c4e8', 600);
    text('and the fourth trick is a Low Moon.', 840, 330, 20, '#b9c4e8', 600);
  }
  text(`YOU  ${game.playerScore}   —   ${game.rivalScore}  ${game.rival.name.toUpperCase()}`, 840, 382, 34, PALETTE.cream, 900);
  drawLanternScore(ctx, 722, 428, game.playerScore, MATCH_TARGET, '', '#ffb84d', false);
  drawSpeech(96, 84);
  if (win && !game.champion) addButton('next', 840, 512, 360, 60, `NEXT: ${RIVALS[game.rivalIndex + 1].name.toUpperCase()} ▶`);
  else if (win) addButton('again', 840, 512, 360, 60, 'SAIL AGAIN ↻');
  else addButton('retry', 840, 512, 360, 60, 'REMATCH ↻');
  addButton('title', 840, 640, 240, 50, 'Title', false);
  drawAnimsAndParticles();
}

function drawHandEnd() {
  drawTableScreen();
  ctx.fillStyle = 'rgba(5,7,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  drawPanel(ctx, 390, 210, 500, 340, 'rgba(13,18,48,0.95)');
  text(`HAND ${game.handNumber} COMPLETE`, 640, 262, 34, '#ffd98a', 900);
  text(`Tricks: you ${game.tricksWon.player} — ${game.tricksWon.rival} ${game.rival.name}`, 640, 310, 21, PALETTE.cream, 700);
  text(`YOU  ${game.playerScore}   —   ${game.rivalScore}  ${game.rival.name.toUpperCase()}`, 640, 358, 32, PALETTE.cream, 900);
  text(`First to ${MATCH_TARGET} lanterns takes the crossing.`, 640, 398, 19, '#b9c4e8', 600);
  addButton('nextHand', 640, 468, 300, 58, 'DEAL NEXT HAND ▶');
}

function drawHelp() {
  ctx.fillStyle = 'rgba(5,7,24,0.72)';
  ctx.fillRect(0, 0, W, H);
  drawPanel(ctx, 290, 110, 700, 580, 'rgba(13,18,48,0.97)');
  text('HOW TO PLAY TIDEBOUND', 640, 156, 32, '#ffd98a', 900);
  const lines = [
    ['Goal', `First to ${MATCH_TARGET} lanterns (points) wins the crossing.`],
    ['Tricks', 'Leader plays a card; the other must follow suit if able.'],
    ['Moon Wheel', 'The suit at the top of the wheel is trump — it rotates'],
    ['', 'every trick. The panel shows trump now and next: plan ahead!'],
    ['Low Moon', 'Every 4th trick the LOWEST card wins instead.'],
    ['Eclipse ☾', 'Wild: always takes the trick, scores 0, and reverses'],
    ['', 'the direction the Moon Wheel turns.'],
    ['Points', '7-9 = 1 · 10/J = 2 · Q/K = 3 · A = 4 (gem on the card).'],
    ['Streak', `Win 3 tricks in a row for +${STREAK_BONUS} bonus lanterns.`],
    ['Rivals', 'Beat Pip, then Madame Vesper, then Captain Nocturne.'],
    ['Keys', '1-8 or ←→ + Enter play · Space continue · H P M R'],
  ];
  lines.forEach(([head, body], i) => {
    text(head, 350, 206 + i * 40, 20, '#ffd98a', 900, 'left');
    text(body, 512, 206 + i * 40, 20, PALETTE.cream, 600, 'left');
  });
  addButton('closeHelp', 640, 640, 220, 50, 'CLOSE');
}

function draw() {
  buttons = [];
  if (game.screen === 'title') drawTitle();
  else if (game.screen === 'win') drawEndScreen(true);
  else if (game.screen === 'loss') drawEndScreen(false);
  else if (game.screen === 'handEnd') drawHandEnd();
  else drawTableScreen();
  if (game.help) drawHelp();
  if (game.paused && game.screen === 'table') {
    ctx.fillStyle = 'rgba(5,7,24,0.55)';
    ctx.fillRect(0, 0, W, H);
    text('PAUSED — press P to row on', 640, 400, 38, '#ffd98a', 900);
  }
  if (isMuted()) text('♪ muted (M)', 1180, 782, 15, 'rgba(255,248,231,0.7)', 700);
}

// --- Update ------------------------------------------------------------------

function update(dt) {
  if (game.paused || game.help) return;
  clock += dt;
  game.dealAnim = Math.min(1, game.dealAnim + dt * 1.15);
  for (const a of game.anims) a.t += dt / a.dur;
  game.anims = game.anims.filter((a) => a.t < 1.15);
  for (const p of game.particles) {
    p.life += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 260 * dt; p.vx *= 0.985;
  }
  game.particles = game.particles.filter((p) => p.life < p.ttl);
  for (const f of game.floaters) f.life += dt;
  game.floaters = game.floaters.filter((f) => f.life < f.ttl);

  if (game.screen !== 'table') return;
  if (game.awaiting === 'rival') {
    game.timer -= dt;
    if (game.timer <= 0) rivalMove();
  } else if (game.awaiting === 'resolve') {
    game.timer -= dt;
    if (game.timer <= 0) resolveTrick();
  } else if (game.awaiting === 'anim') {
    game.timer -= dt;
    if (game.timer <= 0) afterTrick();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!SHOT) update(dt);
  draw();
  requestAnimationFrame(frame);
}

// --- Input -------------------------------------------------------------------

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = toGameCoords(event);
  game.hover = -1;
  // topmost card wins: scan from the right
  for (let i = cardRects.length - 1; i >= 0; i--) {
    const r = cardRects[i];
    if (mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h) {
      game.hover = r.index;
      break;
    }
  }
  canvas.style.cursor = game.hover >= 0 || buttons.some(
    (b) => Math.abs(mouse.x - b.x) < b.w / 2 && Math.abs(mouse.y - b.y) < b.h / 2,
  ) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  sfx.unlock();
  mouse = toGameCoords(event);
  for (const b of buttons) {
    if (Math.abs(mouse.x - b.x) <= b.w / 2 && Math.abs(mouse.y - b.y) <= b.h / 2) {
      pressButton(b.id);
      return;
    }
  }
  if (game.hover >= 0) tryPlayPlayer(game.hover);
});

function pressButton(id) {
  sfx.select();
  if (id === 'start') startMatch(0);
  else if (id === 'next') startMatch(game.rivalIndex + 1);
  else if (id === 'again') startMatch(0);
  else if (id === 'retry') startMatch(game.rivalIndex);
  else if (id === 'title') { game.screen = 'title'; game.speech = ''; }
  else if (id === 'nextHand') { game.handNumber += 1; startHand(); }
  else if (id === 'closeHelp') game.help = false;
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  sfx.unlock();
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (key === 'h') { game.help = !game.help; return; }
  if (key === 'p' && game.screen === 'table') { game.paused = !game.paused; return; }
  if (game.help) { if (key === 'escape' || key === ' ') game.help = false; return; }
  if (key === 'r' && game.screen !== 'title') { startMatch(game.rivalIndex); return; }
  if (game.screen === 'title' && (key === ' ' || key === 'enter')) { startMatch(0); return; }
  if (game.screen === 'handEnd' && (key === ' ' || key === 'enter')) {
    game.handNumber += 1; startHand(); return;
  }
  if ((game.screen === 'win' || game.screen === 'loss') && (key === ' ' || key === 'enter')) {
    if (game.screen === 'win' && !game.champion) startMatch(game.rivalIndex + 1);
    else if (game.screen === 'win') startMatch(0);
    else startMatch(game.rivalIndex);
    return;
  }
  if (game.screen !== 'table' || game.awaiting !== 'player') return;
  if (/^[1-8]$/.test(key)) tryPlayPlayer(Number(key) - 1);
  else if (key === 'arrowleft') { game.selected = Math.max(0, game.selected - 1); sfx.select(); }
  else if (key === 'arrowright') { game.selected = Math.min(game.playerHand.length - 1, game.selected + 1); sfx.select(); }
  else if (key === 'enter' || key === ' ') tryPlayPlayer(game.selected);
});

// --- Screenshot staging (real game state, deterministic) ----------------------

function stageShot(name) {
  if (name === 'title') {
    game.screen = 'title';
    return;
  }
  if (name === 'win' || name === 'loss') {
    game.rivalIndex = 2;
    game.rival = RIVALS[2];
    game.screen = name;
    game.champion = name === 'win';
    game.playerScore = name === 'win' ? 42 : 28;
    game.rivalScore = name === 'win' ? 31 : 41;
    game.mood = name === 'win' ? 'lose' : 'win';
    say(name === 'win' ? game.rival.lines.loseMatch : game.rival.lines.winMatch, 999);
    return;
  }
  // cover: mid-match against Madame Vesper, a Low Moon approaching,
  // player about to take the trick with the Ace of the trump suit.
  game.rivalIndex = 1;
  game.rival = RIVALS[1];
  game.screen = 'table';
  game.playerScore = 23;
  game.rivalScore = 18;
  game.handNumber = 2;
  game.trick = 4; // trick 5 of 8
  game.wheel = { index: 1, direction: 1 }; // trump = Tides, next = Reeds
  game.playerStreak = 2;
  game.rivalStreak = 0;
  game.tricksWon = { player: 3, rival: 1 };
  game.dealAnim = 1;
  game.awaiting = 'resolve';
  game.ledBy = 'rival';
  game.followBy = 'player';
  game.ledCard = { id: 'tide-Q', suit: 'tide', label: 'Q', value: 12, points: 3, eclipse: false };
  game.followCard = { id: 'tide-A', suit: 'tide', label: 'A', value: 14, points: 4, eclipse: false };
  game.playerHand = sortHand([
    { id: 'lantern-K', suit: 'lantern', label: 'K', value: 13, points: 3, eclipse: false },
    { id: 'tide-9', suit: 'tide', label: '9', value: 9, points: 1, eclipse: false },
    { id: 'reed-A', suit: 'reed', label: 'A', value: 14, points: 4, eclipse: false },
    { id: 'star-7', suit: 'star', label: '7', value: 7, points: 1, eclipse: false },
    { id: 'eclipse', suit: 'eclipse', label: '☾', value: 15, points: 0, eclipse: true },
  ], 'tide');
  game.rivalHand = [
    { id: 'r1', suit: 'reed', label: '8', value: 8, points: 1, eclipse: false },
    { id: 'r2', suit: 'star', label: 'Q', value: 12, points: 3, eclipse: false },
    { id: 'r3', suit: 'lantern', label: '5', value: 5, points: 0, eclipse: false },
    { id: 'r4', suit: 'reed', label: 'J', value: 11, points: 2, eclipse: false },
  ];
  game.message = 'Ace of Tides takes it — one more trick lights the streak!';
  say('Interesting. The future just blinked.', 999);
  game.mood = 'lose';
  burst(790, 428, ['#ffb84d', '#ffd98a', '#57c98a'], 18, 170);
  game.particles.forEach((p) => { p.life = 0.25; });
  floater(790, 318, '+7', '#ffd98a', 34);
  game.floaters.forEach((f) => { f.life = 0.2; });
}

if (SHOT) stageShot(SHOT);
requestAnimationFrame(frame);
