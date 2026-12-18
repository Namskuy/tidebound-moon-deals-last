// The shattered-sky arena: layered painted background, the great
// prism, floating shards, aurora ribbons and the two duelists.
// One light source — the prism at top center — rims everything gold.

import { W, H, PALETTE, SUITS } from './config.js';
import { makeRng } from './rng.js';

const stars = [];
{
  const rng = makeRng(99);
  for (let i = 0; i < 170; i++) {
    stars.push({ x: rng() * W, y: rng() * 520, r: 0.8 + rng() * 2.2, tw: rng() * 6.28 });
  }
}
const shards = [];
{
  const rng = makeRng(41);
  for (let i = 0; i < 16; i++) {
    shards.push({ x: 40 + rng() * (W - 80), y: 60 + rng() * 430,
      s: 8 + rng() * 30, ph: rng() * 6.28, hue: ['#ff5a36', '#14b8e6', '#22c55e', '#f5c518', '#b04dff'][i % 5] });
  }
}

export function drawSuitShape(ctx, suitId, x, y, size, color) {
  const suit = SUITS[suitId];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(22,10,46,0.85)';
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.beginPath();
  if (suit.shape === 'triangle') {
    ctx.moveTo(0, -size); ctx.lineTo(size * 0.92, size * 0.78);
    ctx.lineTo(-size * 0.92, size * 0.78); ctx.closePath();
  } else if (suit.shape === 'diamond') {
    ctx.moveTo(0, -size); ctx.lineTo(size * 0.72, 0);
    ctx.lineTo(0, size); ctx.lineTo(-size * 0.72, 0); ctx.closePath();
  } else if (suit.shape === 'star') {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.45 : size;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  } else { // droplet
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.85, size * 0.1, size * 0.7, size * 0.85, 0, size * 0.9);
    ctx.bezierCurveTo(-size * 0.7, size * 0.85, -size * 0.85, size * 0.1, 0, -size);
  }
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

function aurora(ctx, t) {
  const bands = [
    ['rgba(61,220,151,0.20)', 120, 0.9], ['rgba(20,184,230,0.18)', 175, 1.3],
    ['rgba(176,77,255,0.20)', 80, 0.6],
  ];
  for (const [color, baseY, sp] of bands) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, baseY + Math.sin(t * sp) * 22);
    for (let x = 0; x <= W; x += 64) {
      ctx.lineTo(x, baseY + Math.sin(x * 0.004 + t * sp) * 34);
    }
    for (let x = W; x >= 0; x -= 64) {
      ctx.lineTo(x, baseY + 66 + Math.sin(x * 0.004 + t * sp + 0.7) * 34);
    }
    ctx.closePath(); ctx.fill();
  }
}

function greatPrism(ctx, t) {
  const cx = W / 2, cy = 96 + Math.sin(t * 0.8) * 6;
  // Refracted beams fanning to the lanes.
  const beams = [['rgba(255,90,54,0.13)', 432], ['rgba(176,77,255,0.15)', 640],
    ['rgba(20,184,230,0.13)', 848]];
  for (const [color, tx] of beams) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 40); ctx.lineTo(tx - 92, 580); ctx.lineTo(tx + 92, 580);
    ctx.closePath(); ctx.fill();
  }
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 190);
  glow.addColorStop(0, 'rgba(255,246,227,0.85)');
  glow.addColorStop(0.35, 'rgba(255,207,92,0.35)');
  glow.addColorStop(1, 'rgba(255,207,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 200, cy - 200, 400, 400);
  // Faceted crystal: silhouette, shaded faces, gold rim from its own light.
  const facets = [
    ['#fff6e3', [[0, -74], [40, -16], [0, 66]]],
    ['#ffd23e', [[0, -74], [0, 66], [-44, -10]]],
    ['#ff8fb2', [[40, -16], [58, 30], [0, 66]]],
    ['#8be9ff', [[-44, -10], [0, 66], [-56, 26]]],
  ];
  for (const [color, pts] of facets) {
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(22,10,46,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(cx + px, cy + py) : ctx.moveTo(cx + px, cy + py)));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(cx - 6, cy - 34, 7, 0, Math.PI * 2); ctx.fill();
}

function floatingShard(ctx, s, t) {
  const y = s.y + Math.sin(t * 0.9 + s.ph) * 9;
  ctx.save();
  ctx.translate(s.x, y);
  ctx.rotate(Math.sin(t * 0.5 + s.ph) * 0.16);
  ctx.fillStyle = 'rgba(22,10,46,0.35)';
  ctx.beginPath(); ctx.ellipse(4, s.s * 1.25, s.s * 0.8, s.s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
  const grad = ctx.createLinearGradient(0, -s.s, 0, s.s);
  grad.addColorStop(0, s.hue); grad.addColorStop(1, '#2a1454');
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(255,246,227,0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -s.s); ctx.lineTo(s.s * 0.62, -s.s * 0.1);
  ctx.lineTo(s.s * 0.3, s.s); ctx.lineTo(-s.s * 0.42, s.s * 0.55);
  ctx.lineTo(-s.s * 0.6, -s.s * 0.25); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, -s.s); ctx.lineTo(s.s * 0.3, -s.s * 0.2); ctx.lineTo(-s.s * 0.2, -s.s * 0.2);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawBackground(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyMid);
  sky.addColorStop(0.66, PALETTE.horizon);
  sky.addColorStop(1, '#34104e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  for (const s of stars) {
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + s.tw));
    ctx.fillStyle = '#fff6e3';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  aurora(ctx, t);
  // Distant broken mountains, low contrast.
  ctx.fillStyle = 'rgba(42,20,84,0.75)';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  const peaks = [70, 430, 180, 500, 300, 410, 430, 520, 560, 445, 700, 530, 830, 420, 960, 515, 1080, 440, 1200, 505, 1280, 455];
  for (let i = 0; i < peaks.length; i += 2) ctx.lineTo(peaks[i], peaks[i + 1]);
  ctx.lineTo(W, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  for (const s of shards) floatingShard(ctx, s, t);
  greatPrism(ctx, t);
  // Arena platform: a floating slab with a gold rim and rune ring.
  const slab = ctx.createLinearGradient(0, 540, 0, 700);
  slab.addColorStop(0, '#3d1e75'); slab.addColorStop(1, '#1d0c42');
  ctx.fillStyle = slab;
  ctx.beginPath();
  ctx.moveTo(300, 585); ctx.lineTo(980, 585); ctx.lineTo(1080, 690);
  ctx.lineTo(640, 745); ctx.lineTo(200, 690); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,92,0.75)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.20)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(640, 648, 330, 52, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.save();
  ctx.translate(640, 648);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    ctx.fillStyle = i % 3 ? 'rgba(255,207,92,0.5)' : 'rgba(139,233,255,0.7)';
    ctx.fillRect(318, -2, 14, 4);
  }
  ctx.restore();
  // Vignette to hold the eye on the lanes.
  const vig = ctx.createRadialGradient(640, 400, 340, 640, 400, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,4,28,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

// The Warden: hooded mask figure, layered cloak, glowing eyes,
// orbiting shard crown. Bobs and breathes; flashes when hurt.
export function drawWarden(ctx, x, y, scale, t, hue, hurt = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6) * 5);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(10,4,28,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 118, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
  const cloak = ctx.createLinearGradient(0, -70, 0, 120);
  cloak.addColorStop(0, hurt > 0 ? '#ff8fa3' : '#3d1e75');
  cloak.addColorStop(1, '#160a2e');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(58, -70, 66, 30, 82, 116);
  ctx.bezierCurveTo(40, 96, -40, 96, -82, 116);
  ctx.bezierCurveTo(-66, 30, -58, -70, 0, -78);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hue; ctx.lineWidth = 3; ctx.stroke();
  // Cloak folds + gold clasp.
  ctx.strokeStyle = 'rgba(255,246,227,0.18)'; ctx.lineWidth = 3;
  for (const fx of [-38, -14, 16, 42]) {
    ctx.beginPath(); ctx.moveTo(fx * 0.5, -6);
    ctx.quadraticCurveTo(fx, 52, fx * 1.25, 104); ctx.stroke();
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(0, 2, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
  // Mask: pale porcelain, crack, glowing eyes.
  const mask = ctx.createLinearGradient(-30, -80, 34, -6);
  mask.addColorStop(0, '#fff6e3'); mask.addColorStop(1, '#d9c8ff');
  ctx.fillStyle = mask;
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.bezierCurveTo(36, -80, 40, -38, 26, -12);
  ctx.bezierCurveTo(14, 8, -14, 8, -26, -12);
  ctx.bezierCurveTo(-40, -38, -36, -80, 0, -84);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(22,10,46,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, -80); ctx.lineTo(6, -56); ctx.lineTo(16, -38); ctx.stroke();
  for (const ex of [-15, 15]) {
    const g = ctx.createRadialGradient(ex, -44, 1, ex, -44, 15);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, hue); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(ex, -44, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.ellipse(ex, -44, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hue;
    ctx.beginPath(); ctx.arc(ex, -44, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -14, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // Orbiting crown shards.
  for (let i = 0; i < 5; i++) {
    const a = t * 1.1 + (i * Math.PI * 2) / 5;
    const sx = Math.cos(a) * 58, sy = -96 + Math.sin(a) * 13;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a);
    ctx.fillStyle = hue;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(7, 8); ctx.lineTo(-7, 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// You: the little prism knight, scarf flying, sword of refracted light.
export function drawKnight(ctx, x, y, scale, t, hurt = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2 + 1) * 4);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(10,4,28,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 92, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Scarf.
  ctx.fillStyle = '#ff4d6d';
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.quadraticCurveTo(-78, -6 + Math.sin(t * 3) * 8, -96, 26 + Math.sin(t * 3 + 1) * 10);
  ctx.quadraticCurveTo(-58, 34, -20, 16); ctx.closePath(); ctx.fill();
  // Armor body.
  const armor = ctx.createLinearGradient(-40, -30, 44, 92);
  armor.addColorStop(0, hurt > 0 ? '#ffb3c1' : '#8be9ff');
  armor.addColorStop(0.55, '#4361ee'); armor.addColorStop(1, '#2a1454');
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(44, -28, 50, 38, 38, 90);
  ctx.lineTo(-38, 90);
  ctx.bezierCurveTo(-50, 38, -44, -28, 0, -34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(15, 16); ctx.lineTo(0, 48);
  ctx.lineTo(-15, 16); ctx.closePath(); ctx.fill();
  ctx.stroke();
  // Helm with plume.
  ctx.fillStyle = '#d9e6ff';
  ctx.beginPath(); ctx.arc(0, -56, 33, Math.PI, 0);
  ctx.lineTo(30, -30); ctx.lineTo(-30, -30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.quadraticCurveTo(34, -96 + Math.sin(t * 2.6) * 5, 48, -66);
  ctx.quadraticCurveTo(22, -72, 2, -70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-21, -52, 42, 8);
  ctx.fillStyle = '#8be9ff';
  ctx.fillRect(-17, -50, 12, 4); ctx.fillRect(6, -50, 12, 4);
  // Light sword.
  ctx.save();
  ctx.translate(46, 22); ctx.rotate(-0.5 + Math.sin(t * 1.8) * 0.06);
  const blade = ctx.createLinearGradient(0, 0, 0, -92);
  blade.addColorStop(0, 'rgba(139,233,255,0.15)');
  blade.addColorStop(1, '#ffffff');
  ctx.fillStyle = blade;
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, -98); ctx.lineTo(6, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.gold; ctx.fillRect(-16, -2, 32, 7);
  ctx.fillStyle = '#5b3413'; ctx.fillRect(-4, 5, 8, 20);
  ctx.restore();
  ctx.restore();
}
