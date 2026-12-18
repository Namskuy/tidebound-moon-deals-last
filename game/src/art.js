// TIDEBOUND art: every sprite is drawn in layered vector shapes —
// silhouette, base, shading from one lantern light (upper right),
// highlight, ink outline, identity detail, contact shadow.

import { SUITS, suitById, cardName } from './cards.js';

export const PALETTE = {
  night: '#101736', deep: '#0a0f28', river: '#0e4a5a', felt: '#14635c',
  feltDark: '#0d4a45', parchment: '#fff3d6', parchmentShade: '#f0dcb2',
  lantern: '#ffb84d', coral: '#ff6b5e', ink: '#1b2145', cream: '#fff8e7',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function star4(ctx, x, y, r, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.32;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// --- Suit emblems: one readable silhouette per suit ------------------------

export function drawSuitIcon(ctx, suitId, x, y, size, colorOverride) {
  const suit = suitById(suitId);
  const color = colorOverride || suit.color;
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.ink;
  if (suitId === 'lantern') {
    // hanging lantern: cap, glowing ribbed body, tassel
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -13); ctx.stroke();
    roundRect(ctx, -7, -14, 14, 5, 2); ctx.fillStyle = PALETTE.ink; ctx.fill();
    const grad = ctx.createRadialGradient(3, -2, 2, 0, 0, 17);
    grad.addColorStop(0, '#ffe9b0'); grad.addColorStop(0.55, color); grad.addColorStop(1, suit.deep);
    ctx.beginPath(); ctx.ellipse(0, 1, 13, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(27,33,69,0.55)'; ctx.lineWidth = 1.6;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.35, 1, Math.abs(dx) * 0.72 + 2.5, 14.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ellipse(ctx, 3.5, -3, 3.4, 5, 'rgba(255,255,240,0.95)');
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 20); ctx.stroke();
    star4(ctx, 0, 23, 4, color);
  } else if (suitId === 'tide') {
    // cresting wave with foam curls
    ctx.beginPath();
    ctx.moveTo(-19, 12);
    ctx.bezierCurveTo(-19, -6, -8, -17, 4, -17);
    ctx.bezierCurveTo(15, -17, 19, -8, 15, -2);
    ctx.bezierCurveTo(12, 2, 6, 1, 6, -4);
    ctx.bezierCurveTo(6, -8, 1, -9, -2, -5);
    ctx.bezierCurveTo(-6, 0, -4, 8, 2, 12);
    ctx.closePath();
    const grad = ctx.createLinearGradient(-14, -16, 14, 14);
    grad.addColorStop(0, suit.glow); grad.addColorStop(1, suit.deep);
    ctx.fillStyle = grad; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,231,0.9)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(7, -11, 5.5, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 17); ctx.quadraticCurveTo(-8, 12, 0, 17);
    ctx.quadraticCurveTo(8, 22, 17, 17); ctx.strokeStyle = color; ctx.lineWidth = 3.4; ctx.stroke();
    ellipse(ctx, -12, -12, 2.6, 2.6, '#dff7ff');
    ellipse(ctx, 14, 8, 2.2, 2.2, '#dff7ff');
  } else if (suitId === 'reed') {
    // three reed stalks with cattails and a leaf blade
    ctx.lineCap = 'round';
    const stalk = (dx, lean, h, head) => {
      ctx.strokeStyle = suit.deep; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(dx, 19);
      ctx.quadraticCurveTo(dx + lean * 0.4, 19 - h * 0.55, dx + lean, 19 - h); ctx.stroke();
      if (head) {
        ctx.save(); ctx.translate(dx + lean, 19 - h - 4); ctx.rotate(lean * 0.02);
        roundRect(ctx, -3.4, -9, 6.8, 15, 3.4);
        ctx.fillStyle = '#8a5a2b'; ctx.fill();
        ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.restore();
      }
    };
    stalk(-11, -5, 30, true);
    stalk(0, 1, 38, true);
    stalk(11, 6, 27, false);
    ctx.beginPath();
    ctx.moveTo(2, 19); ctx.quadraticCurveTo(16, 8, 19, -8);
    ctx.quadraticCurveTo(10, 4, 5, 19); ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(14,74,90,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-17, 20); ctx.quadraticCurveTo(-8, 16, 0, 20);
    ctx.quadraticCurveTo(9, 24, 18, 20); ctx.stroke();
  } else if (suitId === 'star') {
    star4(ctx, 0, -2, 19, color);
    star4(ctx, 0, -2, 19, 'rgba(0,0,0,0)');
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -2, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b0'; ctx.fill(); ctx.stroke();
    star4(ctx, -15, 13, 6, suit.glow, 0.4);
    star4(ctx, 15, 14, 5, suit.glow, -0.3);
    ellipse(ctx, 13, -16, 2.4, 2.4, '#fff3d6');
    ellipse(ctx, -14, -13, 2, 2, '#fff3d6');
  } else {
    // eclipse: black disc, gold corona
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i % 2 ? '#ffb84d' : '#ff8a3d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * (19 + (i % 3) * 2.4), Math.sin(a) * (19 + (i % 3) * 2.4));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
    ctx.fillStyle = '#141a38'; ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; ctx.stroke();
    ellipse(ctx, 4.5, -4.5, 3, 4.4, 'rgba(167,148,255,0.5)');
  }
  ctx.restore();
}

// --- Cards ------------------------------------------------------------------

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const { rot = 0, trump = false, dim = false, lift = 0, selected = false, glowPulse = 0 } = opts;
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.rotate(rot);
  // contact shadow falls left-down, away from the lantern light
  roundRect(ctx, -w / 2 - 5, -h / 2 + 9, w, h, 13);
  ctx.fillStyle = 'rgba(6,8,28,0.45)';
  ctx.fill();
  if (trump || selected) {
    const pulse = 0.55 + 0.3 * Math.sin(glowPulse);
    roundRect(ctx, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 17);
    ctx.fillStyle = selected ? `rgba(255,107,94,${pulse})` : `rgba(255,184,77,${pulse * 0.85})`;
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  if (card.eclipse) {
    grad.addColorStop(0, '#2a2f5e'); grad.addColorStop(0.6, '#171c42'); grad.addColorStop(1, '#0d1130');
  } else {
    grad.addColorStop(0, '#fffaf0'); grad.addColorStop(0.55, PALETTE.parchment); grad.addColorStop(1, PALETTE.parchmentShade);
  }
  roundRect(ctx, -w / 2, -h / 2, w, h, 13);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = card.eclipse ? '#ffd98a' : PALETTE.ink;
  ctx.stroke();
  // inner frame + corner flourishes
  const suit = suitById(card.suit);
  roundRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 9);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = card.eclipse ? 'rgba(255,217,138,0.8)' : suit.color;
  ctx.stroke();
  for (const [cx, cy] of [[-w / 2 + 13, -h / 2 + 13], [w / 2 - 13, -h / 2 + 13], [-w / 2 + 13, h / 2 - 13], [w / 2 - 13, h / 2 - 13]]) {
    ellipse(ctx, cx, cy, 2.2, 2.2, card.eclipse ? '#ffd98a' : suit.color);
  }
  // art window: night sky disc behind the emblem
  const winY = -h * 0.13;
  ctx.save();
  ctx.beginPath(); ctx.arc(0, winY, w * 0.335, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, winY - w * 0.34, 0, winY + w * 0.34);
  if (card.eclipse) { sky.addColorStop(0, '#3a2f6e'); sky.addColorStop(1, '#141a38'); }
  else { sky.addColorStop(0, suit.color); sky.addColorStop(0.6, suit.deep); sky.addColorStop(1, '#101736'); }
  ctx.fillStyle = sky;
  ctx.fillRect(-w * 0.36, winY - w * 0.36, w * 0.72, w * 0.72);
  // tiny stars + hill silhouette inside the window
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  for (const [sx, sy, sr] of [[-0.24, -0.2, 1.8], [0.2, -0.26, 1.5], [0.27, -0.05, 1.3], [-0.28, 0.02, 1.3]]) {
    ellipse(ctx, sx * w, winY + sy * w, sr, sr, 'rgba(255,248,231,0.85)');
  }
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, winY + w * 0.34);
  ctx.quadraticCurveTo(-w * 0.12, winY + w * 0.13, w * 0.08, winY + w * 0.24);
  ctx.quadraticCurveTo(w * 0.24, winY + w * 0.31, w * 0.36, winY + w * 0.2);
  ctx.lineTo(w * 0.36, winY + w * 0.36); ctx.closePath();
  ctx.fillStyle = 'rgba(10,15,40,0.55)'; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, winY, w * 0.335, 0, Math.PI * 2);
  ctx.lineWidth = 2.4; ctx.strokeStyle = card.eclipse ? '#ffd98a' : PALETTE.ink; ctx.stroke();
  drawSuitIcon(ctx, card.suit, 0, winY + 2, w * 0.52);
  // rank corners (readable at thumbnail size)
  ctx.fillStyle = card.eclipse ? '#ffd98a' : suit.deep;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(w * 0.21)}px Georgia, serif`;
  ctx.fillText(card.eclipse ? '☾' : card.label, -w / 2 + w * 0.155, -h / 2 + h * 0.105);
  ctx.save();
  ctx.translate(w / 2 - w * 0.155, h / 2 - h * 0.105);
  ctx.rotate(Math.PI);
  ctx.fillText(card.eclipse ? '☾' : card.label, 0, 0);
  ctx.restore();
  drawSuitIcon(ctx, card.suit, -w / 2 + w * 0.155, -h / 2 + h * 0.225, w * 0.145);
  // name strip + points gem
  roundRect(ctx, -w / 2 + 8, h / 2 - h * 0.205, w - 46, h * 0.115, 7);
  ctx.fillStyle = card.eclipse ? 'rgba(255,217,138,0.16)' : 'rgba(27,33,69,0.09)';
  ctx.fill();
  ctx.fillStyle = card.eclipse ? '#ffe9b0' : PALETTE.ink;
  ctx.font = `700 ${Math.max(10, Math.round(w * 0.092))}px Georgia, serif`;
  ctx.fillText(cardName(card), -14, h / 2 - h * 0.147);
  if (card.points > 0) {
    const gx = w / 2 - w * 0.16; const gy = -h / 2 + h * 0.1;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 11); ctx.lineTo(gx + 9, gy); ctx.lineTo(gx, gy + 11); ctx.lineTo(gx - 9, gy);
    ctx.closePath();
    ctx.fillStyle = PALETTE.lantern; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '900 13px Georgia, serif';
    ctx.fillText(String(card.points), gx, gy + 0.5);
  }
  if (trump && !card.eclipse) {
    star4(ctx, w / 2 - w * 0.16, -h / 2 + h * 0.215, 8, PALETTE.lantern, glowPulse * 0.15);
  }
  if (dim) {
    roundRect(ctx, -w / 2, -h / 2, w, h, 13);
    ctx.fillStyle = 'rgba(16,20,50,0.52)';
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  roundRect(ctx, -w / 2 - 4, -h / 2 + 8, w, h, 12);
  ctx.fillStyle = 'rgba(6,8,28,0.45)'; ctx.fill();
  const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  grad.addColorStop(0, '#2c3a7d'); grad.addColorStop(0.55, '#1d2760'); grad.addColorStop(1, '#121a45');
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  roundRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 8);
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,217,138,0.65)'; ctx.stroke();
  // crescent moon over waves, the ferry mark
  ctx.beginPath(); ctx.arc(-3, -h * 0.14, w * 0.21, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b0'; ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.06, -h * 0.18, w * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#232e6b'; ctx.fill();
  star4(ctx, w * 0.24, -h * 0.26, 7, '#ffd98a');
  ctx.strokeStyle = '#39c2d7'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const wy = h * 0.08 + i * h * 0.11;
    ctx.beginPath();
    ctx.moveTo(-w * 0.3, wy);
    ctx.quadraticCurveTo(-w * 0.15, wy - 7, 0, wy);
    ctx.quadraticCurveTo(w * 0.15, wy + 7, w * 0.3, wy);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Moon Wheel: the rotating trump dial ------------------------------------

export function drawMoonWheel(ctx, x, y, r, wheel, trickNumber, t) {
  const trumpId = SUITS[((wheel.index % 4) + 4) % 4].id;
  const lowMoon = trickNumber % 4 === 3;
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, -4, 8, r + 6, r + 6, 'rgba(6,8,28,0.4)');
  const grad = ctx.createRadialGradient(r * 0.3, -r * 0.35, r * 0.15, 0, 0, r);
  grad.addColorStop(0, '#3a4486'); grad.addColorStop(0.7, '#232c63'); grad.addColorStop(1, '#161f4d');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.stroke();
  // four suit stations; the trump station burns bright at the top
  const baseAngle = -wheel.index * (Math.PI / 2);
  SUITS.forEach((suit, i) => {
    const a = baseAngle + i * (Math.PI / 2) - Math.PI / 2;
    const sx = Math.cos(a) * r * 0.66;
    const sy = Math.sin(a) * r * 0.66;
    const active = suit.id === trumpId;
    if (active) {
      const pulse = 0.5 + 0.22 * Math.sin(t * 3.2);
      ellipse(ctx, sx, sy, r * 0.34, r * 0.34, `rgba(255,184,77,${pulse})`);
      ctx.beginPath(); ctx.arc(sx, sy, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3d6'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.lantern; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(sx, sy, r * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,243,214,0.16)'; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,243,214,0.4)'; ctx.stroke();
    }
    drawSuitIcon(ctx, suit.id, sx, sy + 1, active ? r * 0.52 : r * 0.4);
  });
  // centre moon + direction arrow
  ctx.beginPath(); ctx.arc(-3, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = lowMoon ? '#a794ff' : '#ffe9b0'; ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.05, -r * 0.05, r * 0.17, 0, Math.PI * 2);
  ctx.fillStyle = '#2a3474'; ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const dir = wheel.direction;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, dir > 0 ? -0.5 : Math.PI + 0.5, dir > 0 ? 0.35 : Math.PI - 0.35, dir < 0);
  ctx.stroke();
  const tipA = dir > 0 ? 0.35 : Math.PI - 0.35;
  const tx = Math.cos(tipA) * r * 0.88; const ty = Math.sin(tipA) * r * 0.88;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx - dir * 9, ty - 3);
  ctx.lineTo(tx - 2, ty + 9);
  ctx.closePath();
  ctx.fillStyle = '#ffd98a'; ctx.fill();
  ctx.restore();
  return { trumpId, lowMoon };
}

// --- Rival portraits: layered ferryman characters ---------------------------

export function drawRival(ctx, rival, x, y, scale, t, mood = 'idle') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(t * 1.7) * 2.2;
  ctx.translate(0, bob);
  ellipse(ctx, -3, 86, 52, 12, 'rgba(6,8,28,0.45)');
  // cloak body with shading and trim
  const cloakGrad = ctx.createLinearGradient(-45, -20, 45, 85);
  cloakGrad.addColorStop(0, rival.cloak);
  cloakGrad.addColorStop(1, '#141a38');
  ctx.beginPath();
  ctx.moveTo(-46, 84);
  ctx.bezierCurveTo(-48, 30, -34, -6, 0, -12);
  ctx.bezierCurveTo(34, -6, 48, 30, 46, 84);
  ctx.quadraticCurveTo(0, 94, -46, 84);
  ctx.closePath();
  ctx.fillStyle = cloakGrad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-46, 84); ctx.quadraticCurveTo(0, 94, 46, 84);
  ctx.lineTo(44, 72); ctx.quadraticCurveTo(0, 82, -44, 72); ctx.closePath();
  ctx.fillStyle = rival.accent; ctx.fill();
  // scarf
  ctx.beginPath();
  ctx.moveTo(-24, 8); ctx.quadraticCurveTo(0, 20, 24, 8);
  ctx.quadraticCurveTo(20, 26, 6, 30); ctx.lineTo(12, 52);
  ctx.quadraticCurveTo(2, 56, -4, 50); ctx.lineTo(-8, 30);
  ctx.quadraticCurveTo(-22, 24, -24, 8); ctx.closePath();
  ctx.fillStyle = rival.accent; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  // held lantern (the light source of the whole scene)
  const sway = Math.sin(t * 1.3) * 0.09;
  ctx.save();
  ctx.translate(44, 34); ctx.rotate(sway);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-14, -16); ctx.quadraticCurveTo(0, -26, 2, -12); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(2, 4, 2, 2, 4, 30);
  lampGlow.addColorStop(0, 'rgba(255,233,176,0.95)');
  lampGlow.addColorStop(0.4, 'rgba(255,184,77,0.55)');
  lampGlow.addColorStop(1, 'rgba(255,184,77,0)');
  ellipse(ctx, 2, 4, 30, 30, lampGlow);
  drawSuitIcon(ctx, 'lantern', 2, 4, 34);
  ctx.restore();
  // head by species
  const blink = (t % 3.7) < 0.12;
  const look = mood === 'win' ? -2 : mood === 'lose' ? 2.5 : 0;
  if (rival.species === 'mouse') {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(side * 24, -52, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#9aa3b8'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(side * 24, -52, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f2b8c6'; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, -34, 27, 25, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#b8c0d4'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -20, 15, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8ecf6'; ctx.fill();
    ellipse(ctx, 0, -27, 4.6, 3.6, '#e56b8c');
    ctx.strokeStyle = 'rgba(27,33,69,0.6)'; ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(side * 8, -24 + i * 3);
      ctx.lineTo(side * 30, -28 + i * 5); ctx.stroke();
    }
    // deck cap
    ctx.beginPath(); ctx.ellipse(0, -56, 24, 9, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#2e6b8a'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    roundRect(ctx, -24, -58, 48, 5, 2.5); ctx.fillStyle = '#ffb84d'; ctx.fill();
  } else if (rival.species === 'owl') {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 12, -58); ctx.lineTo(side * 30, -74); ctx.lineTo(side * 32, -46);
      ctx.closePath();
      ctx.fillStyle = '#6b5636'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, -34, 30, 28, 0, 0, Math.PI * 2);
    const headGrad = ctx.createLinearGradient(-28, -60, 28, -8);
    headGrad.addColorStop(0, '#a07d4a'); headGrad.addColorStop(1, '#6b5636');
    ctx.fillStyle = headGrad; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * 13, -38, 12.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f4e3c2'; ctx.fill();
      ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.lineTo(0, -16); ctx.closePath();
    ctx.fillStyle = '#e8890c'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    // star hairpin + veil dots
    star4(ctx, 24, -62, 8, '#ffd98a', t * 0.4);
  } else {
    // fox: pointed ears, orange mask, cream muzzle, sly grin
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 8, -52); ctx.lineTo(side * 30, -82); ctx.lineTo(side * 34, -40);
      ctx.closePath();
      ctx.fillStyle = '#d96c2c'; ctx.fill();
      ctx.lineWidth = 2.8; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(side * 17, -54); ctx.lineTo(side * 28, -72); ctx.lineTo(side * 30, -46);
      ctx.closePath();
      ctx.fillStyle = '#5a3220'; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, -34, 29, 27, 0, 0, Math.PI * 2);
    const foxGrad = ctx.createLinearGradient(-26, -60, 26, -8);
    foxGrad.addColorStop(0, '#f08a3c'); foxGrad.addColorStop(1, '#c85a1e');
    ctx.fillStyle = foxGrad; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-24, -22); ctx.quadraticCurveTo(0, 2, 24, -22);
    ctx.quadraticCurveTo(14, -6, 0, -6); ctx.quadraticCurveTo(-14, -6, -24, -22);
    ctx.closePath();
    ctx.fillStyle = '#fff1dc'; ctx.fill();
    ellipse(ctx, 0, -17, 5, 3.8, PALETTE.ink);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'win') { ctx.moveTo(-9, -9); ctx.quadraticCurveTo(2, -3, 12, -10); }
    else { ctx.moveTo(-8, -8); ctx.quadraticCurveTo(0, -5, 9, -8); }
    ctx.stroke();
    // captain hat
    ctx.beginPath(); ctx.ellipse(0, -60, 27, 10, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#1d2760'; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
    roundRect(ctx, -29, -62, 58, 6, 3); ctx.fillStyle = '#141a38'; ctx.fill();
    star4(ctx, 0, -66, 6.5, '#ffd98a');
  }
  // eyes (shared, blink + mood)
  const eyeY = rival.species === 'owl' ? -38 : -40;
  const eyeDX = rival.species === 'owl' ? 13 : 11;
  for (const side of [-1, 1]) {
    if (blink || mood === 'win') {
      ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(side * eyeDX, eyeY + 1, 5, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    } else {
      ellipse(ctx, side * eyeDX, eyeY, 4.6, 5.6, '#ffffff');
      ellipse(ctx, side * eyeDX + look * 0.4, eyeY + look, 2.7, 3.4, PALETTE.ink);
      ellipse(ctx, side * eyeDX + 1.2, eyeY - 1.6, 1.1, 1.1, '#ffffff');
    }
  }
  ctx.restore();
}

// --- Scene: night river, ferry deck, table, ambient life ---------------------

export function drawScene(ctx, W, H, t, opts = {}) {
  const { titleMode = false } = opts;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, '#0a0f28'); sky.addColorStop(0.55, '#16205c'); sky.addColorStop(1, '#27407a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // stars (fixed pattern, gentle twinkle)
  for (let i = 0; i < 90; i++) {
    const sx = ((i * 173) % W) + Math.sin(i * 7.3) * 8;
    const sy = ((i * 97) % Math.floor(H * 0.42)) + 8;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i * 1.7));
    ellipse(ctx, sx, sy, i % 9 === 0 ? 2.1 : 1.2, i % 9 === 0 ? 2.1 : 1.2, `rgba(255,248,231,${0.75 * tw})`);
  }
  // great moon with halo, upper right — secondary light
  const moonX = W * 0.845; const moonY = H * 0.16; const moonR = titleMode ? 92 : 64;
  const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 2.6);
  halo.addColorStop(0, 'rgba(255,233,176,0.5)');
  halo.addColorStop(1, 'rgba(255,233,176,0)');
  ellipse(ctx, moonX, moonY, moonR * 2.6, moonR * 2.6, halo);
  ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  const moonGrad = ctx.createRadialGradient(moonX - moonR * 0.35, moonY - moonR * 0.35, moonR * 0.2, moonX, moonY, moonR);
  moonGrad.addColorStop(0, '#fff8e0'); moonGrad.addColorStop(0.8, '#ffe3a1'); moonGrad.addColorStop(1, '#f2c879');
  ctx.fillStyle = moonGrad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(27,33,69,0.35)'; ctx.stroke();
  for (const [cx, cy, cr] of [[-0.3, 0.15, 0.16], [0.28, -0.3, 0.11], [0.15, 0.38, 0.09], [-0.45, -0.35, 0.08]]) {
    ellipse(ctx, moonX + cx * moonR, moonY + cy * moonR, cr * moonR, cr * moonR, 'rgba(214,178,110,0.5)');
  }
  // far hills + lighthouse (depth layer 1)
  ctx.beginPath();
  ctx.moveTo(0, H * 0.44);
  ctx.quadraticCurveTo(W * 0.16, H * 0.34, W * 0.34, H * 0.43);
  ctx.quadraticCurveTo(W * 0.52, H * 0.5, W * 0.7, H * 0.42);
  ctx.quadraticCurveTo(W * 0.88, H * 0.35, W, H * 0.43);
  ctx.lineTo(W, H * 0.56); ctx.lineTo(0, H * 0.56); ctx.closePath();
  ctx.fillStyle = '#1a2a5e'; ctx.fill();
  const lhX = W * 0.075; const lhY = H * 0.4;
  ctx.fillStyle = '#e8ecf6';
  ctx.beginPath();
  ctx.moveTo(lhX - 13, lhY + 52); ctx.lineTo(lhX - 8, lhY - 34);
  ctx.lineTo(lhX + 8, lhY - 34); ctx.lineTo(lhX + 13, lhY + 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.coral;
  ctx.fillRect(lhX - 10.5, lhY - 12, 21, 13);
  ctx.fillRect(lhX - 12, lhY + 18, 24, 13);
  roundRect(ctx, lhX - 9, lhY - 48, 18, 15, 3);
  ctx.fillStyle = '#ffd98a'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  const beam = 0.5 + 0.5 * Math.sin(t * 0.55);
  ctx.save();
  ctx.globalAlpha = 0.05 + 0.07 * beam;
  ctx.beginPath();
  ctx.moveTo(lhX + 8, lhY - 40);
  ctx.lineTo(lhX + 250, lhY - 78 + beam * 36);
  ctx.lineTo(lhX + 250, lhY + 6 + beam * 36);
  ctx.closePath();
  ctx.fillStyle = '#ffe9b0'; ctx.fill();
  ctx.restore();
  // river (depth layer 2) with moon glitter path
  const river = ctx.createLinearGradient(0, H * 0.52, 0, H);
  river.addColorStop(0, '#14586e'); river.addColorStop(0.5, PALETTE.river); river.addColorStop(1, '#082f42');
  ctx.fillStyle = river;
  ctx.fillRect(0, H * 0.52, W, H * 0.48);
  for (let i = 0; i < 46; i++) {
    const gy = H * 0.55 + ((i * 61) % Math.floor(H * 0.4));
    const spread = 26 + (gy - H * 0.52) * 0.55;
    const gx = moonX + Math.sin(i * 12.9 + t * 0.7) * spread;
    const len = 9 + (i % 5) * 6 + Math.sin(t * 2 + i) * 3;
    ctx.strokeStyle = `rgba(255,227,161,${0.16 + 0.2 * Math.abs(Math.sin(t * 1.4 + i * 2.1))})`;
    ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx - len / 2, gy); ctx.lineTo(gx + len / 2, gy); ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    const wy = H * 0.56 + ((i * 83) % Math.floor(H * 0.38));
    const wx = (i * 211 + Math.sin(t * 0.5 + i) * 14) % W;
    ctx.strokeStyle = 'rgba(120,220,235,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 16, wy - 4, wx + 34, wy);
    ctx.stroke();
  }
  // ferry deck planks (depth layer 3, foreground)
  const deckY = H * 0.66;
  const deck = ctx.createLinearGradient(0, deckY, 0, H);
  deck.addColorStop(0, '#7a4a26'); deck.addColorStop(1, '#4c2c15');
  ctx.beginPath();
  ctx.moveTo(W * 0.02, H); ctx.lineTo(W * 0.13, deckY);
  ctx.lineTo(W * 0.87, deckY); ctx.lineTo(W * 0.98, H); ctx.closePath();
  ctx.fillStyle = deck; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,6,0.7)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,17,8,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const px = W * 0.13 + (W * 0.74 * i) / 10;
    ctx.beginPath(); ctx.moveTo(px, deckY + 3);
    ctx.lineTo(W * 0.02 + (W * 0.96 * i) / 10, H); ctx.stroke();
  }
  for (const fy of [0.74, 0.83, 0.93]) {
    ctx.beginPath();
    ctx.moveTo(W * (0.13 - (fy - 0.66) * 0.32), H * fy);
    ctx.lineTo(W * (0.87 + (fy - 0.66) * 0.32), H * fy);
    ctx.stroke();
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.02, H); ctx.lineTo(W * 0.13, deckY);
  ctx.lineTo(W * 0.87, deckY); ctx.lineTo(W * 0.98, H); ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 10; i += 2) {
    ctx.fillStyle = 'rgba(255,205,140,0.07)';
    const px = W * 0.13 + (W * 0.74 * i) / 10;
    ctx.beginPath();
    ctx.moveTo(px, deckY); ctx.lineTo(px + W * 0.074, deckY);
    ctx.lineTo(W * 0.02 + (W * 0.96 * (i + 1)) / 10, H);
    ctx.lineTo(W * 0.02 + (W * 0.96 * i) / 10, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // mast + pennant flag + hanging lanterns (foreground frame)
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.68); ctx.lineTo(W * 0.5, H * 0.045); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W * 0.16, H * 0.13); ctx.lineTo(W * 0.84, H * 0.13); ctx.stroke();
  const flagWave = Math.sin(t * 3.1) * 5;
  ctx.beginPath();
  ctx.moveTo(W * 0.5, H * 0.045);
  ctx.quadraticCurveTo(W * 0.545, H * 0.055 + flagWave, W * 0.585, H * 0.07 + flagWave * 1.4);
  ctx.quadraticCurveTo(W * 0.54, H * 0.082 + flagWave, W * 0.5, H * 0.09);
  ctx.closePath();
  ctx.fillStyle = PALETTE.coral; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  star4(ctx, W * 0.525, H * 0.067 + flagWave * 0.6, 7, '#fff3d6');
  for (const fx of [0.2, 0.34, 0.66, 0.8]) {
    const lx = W * fx;
    const swayA = Math.sin(t * 1.25 + fx * 17) * 0.085;
    ctx.save();
    ctx.translate(lx, H * 0.13);
    ctx.rotate(swayA);
    ctx.strokeStyle = 'rgba(20,14,8,0.85)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 44, 3, 0, 44, 52);
    glow.addColorStop(0, 'rgba(255,205,120,0.55)');
    glow.addColorStop(1, 'rgba(255,184,77,0)');
    ellipse(ctx, 0, 44, 52, 52, glow);
    drawSuitIcon(ctx, 'lantern', 0, 44, 42);
    ctx.restore();
  }
  // reeds at the waterline, swaying (ambient)
  for (const side of [0, 1]) {
    for (let i = 0; i < 7; i++) {
      const rx = side === 0 ? 14 + i * 17 : W - 14 - i * 17;
      const rh = 64 + ((i * 37) % 44);
      const lean = Math.sin(t * 1.1 + i * 1.3 + side * 4) * 6;
      ctx.strokeStyle = i % 2 ? '#1c6b41' : '#2e9e63';
      ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, H * 0.72);
      ctx.quadraticCurveTo(rx + lean * 0.4, H * 0.72 - rh * 0.6, rx + lean, H * 0.72 - rh);
      ctx.stroke();
      if (i % 3 === 0) {
        roundRect(ctx, rx + lean - 3.4, H * 0.72 - rh - 15, 6.8, 17, 3.4);
        ctx.fillStyle = '#8a5a2b'; ctx.fill();
      }
    }
  }
  // fireflies (ambient)
  for (let i = 0; i < 22; i++) {
    const fx = (i * 149 + Math.sin(t * 0.6 + i * 2.4) * 34) % W;
    const fy = H * 0.3 + ((i * 71) % Math.floor(H * 0.42)) + Math.cos(t * 0.9 + i * 1.9) * 13;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.6 + i * 2.7));
    ellipse(ctx, fx, fy, 5.5, 5.5, `rgba(255,217,138,${0.22 * a})`);
    ellipse(ctx, fx, fy, 2, 2, `rgba(255,240,190,${0.95 * a})`);
  }
  if (!titleMode) drawTable(ctx, W, H, t);
  // vignette for focus
  const vig = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.42, W / 2, H * 0.5, H * 0.95);
  vig.addColorStop(0, 'rgba(5,7,24,0)');
  vig.addColorStop(1, 'rgba(5,7,24,0.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawTable(ctx, W, H, t) {
  const cx = W / 2; const cy = H * 0.585;
  // table shadow, rim, felt with radial lantern light from upper right
  ellipse(ctx, cx - 10, cy + 26, W * 0.395, H * 0.245, 'rgba(5,7,24,0.5)');
  ellipse(ctx, cx, cy, W * 0.395, H * 0.245, '#5a3418');
  ellipse(ctx, cx, cy - 7, W * 0.383, H * 0.233, '#7a4a26');
  const felt = ctx.createRadialGradient(cx + W * 0.14, cy - H * 0.1, 60, cx, cy, W * 0.42);
  felt.addColorStop(0, '#1d8276'); felt.addColorStop(0.55, PALETTE.felt); felt.addColorStop(1, PALETTE.feltDark);
  ellipse(ctx, cx, cy - 10, W * 0.368, H * 0.22, felt);
  ctx.beginPath(); ctx.ellipse(cx, cy - 10, W * 0.368, H * 0.22, 0, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,217,138,0.5)'; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy - 10, W * 0.3, H * 0.168, 0, 0, Math.PI * 2);
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,243,214,0.28)'; ctx.stroke();
  // compass rose inlaid in the felt
  ctx.save();
  ctx.translate(cx, cy - 10);
  ctx.scale(1, 0.55);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.sin(t * 0.2) * 0.01;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.09) * 118, Math.sin(a - 0.09) * 118);
    ctx.lineTo(Math.cos(a) * (i % 2 ? 86 : 132), Math.sin(a) * (i % 2 ? 86 : 132));
    ctx.lineTo(Math.cos(a + 0.09) * 118, Math.sin(a + 0.09) * 118);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(255,243,214,0.1)' : 'rgba(255,217,138,0.16)';
    ctx.fill();
  }
  ctx.restore();
  // teapot with steam + sleeping cat on a barrel (ambient props)
  const potX = W * 0.115; const potY = H * 0.79;
  ellipse(ctx, potX - 3, potY + 24, 34, 9, 'rgba(5,7,24,0.4)');
  ctx.beginPath(); ctx.ellipse(potX, potY, 27, 21, 0, 0, Math.PI * 2);
  const potGrad = ctx.createLinearGradient(potX - 24, potY - 18, potX + 24, potY + 18);
  potGrad.addColorStop(0, '#39c2d7'); potGrad.addColorStop(1, '#0e5a73');
  ctx.fillStyle = potGrad; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(potX + 22, potY - 6); ctx.quadraticCurveTo(potX + 42, potY - 16, potX + 44, potY - 2);
  ctx.quadraticCurveTo(potX + 34, potY + 4, potX + 24, potY + 6); ctx.closePath();
  ctx.fillStyle = '#0e7c9c'; ctx.fill(); ctx.stroke();
  ellipse(ctx, potX, potY - 21, 9, 5, '#ffd98a');
  ctx.strokeStyle = 'rgba(255,248,231,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.55 + i * 0.5) % 1;
    ctx.globalAlpha = 0.75 * (1 - ph);
    ctx.beginPath();
    ctx.moveTo(potX + 42, potY - 8 - ph * 34);
    ctx.quadraticCurveTo(potX + 50 + Math.sin(t * 2 + i * 3) * 5, potY - 22 - ph * 34, potX + 44, potY - 34 - ph * 30);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const catX = W * 0.905; const catY = H * 0.8;
  roundRect(ctx, catX - 30, catY - 6, 60, 54, 9);
  ctx.fillStyle = '#6b4226'; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  ctx.strokeStyle = 'rgba(30,17,8,0.6)'; ctx.lineWidth = 2;
  for (const dy of [8, 24, 40]) {
    ctx.beginPath(); ctx.moveTo(catX - 30, catY - 6 + dy); ctx.lineTo(catX + 30, catY - 6 + dy); ctx.stroke();
  }
  const breathe = Math.sin(t * 1.5) * 1.6;
  ctx.beginPath(); ctx.ellipse(catX, catY - 14 - breathe * 0.4, 27, 14 + breathe * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4a5178'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(catX - 24, catY - 20 - breathe * 0.4, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#5a628f'; ctx.fill(); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(catX - 24 + side * 4, catY - 30 - breathe * 0.4);
    ctx.lineTo(catX - 24 + side * 10, catY - 40 - breathe * 0.4);
    ctx.lineTo(catX - 24 + side * 12, catY - 27 - breathe * 0.4);
    ctx.closePath();
    ctx.fillStyle = '#2e3350'; ctx.fill(); ctx.stroke();
  }
  ctx.strokeStyle = '#2e3350'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(catX + 25, catY - 12);
  ctx.quadraticCurveTo(catX + 44, catY - 6 + Math.sin(t * 1.8) * 5, catX + 40, catY - 26 + Math.sin(t * 1.8 + 1) * 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('z', catX - 38, catY - 42 - ((t * 9) % 16));
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('z', catX - 30, catY - 34 - ((t * 9 + 8) % 16));
}

// Score as a string of lit lanterns toward the match target.
export function drawLanternScore(ctx, x, y, score, target, label, color, alignRight = false) {
  const total = 10;
  const lit = Math.round((score / target) * total);
  ctx.save();
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '800 19px Georgia, serif';
  if (label) ctx.fillText(`${label}  ${score}`, x, y - 16);
  for (let i = 0; i < total; i++) {
    const lx = alignRight ? x - i * 24 - 10 : x + i * 24 + 10;
    const on = i < lit;
    if (on) ellipse(ctx, lx, y + 8, 15, 15, 'rgba(255,184,77,0.35)');
    drawSuitIcon(ctx, 'lantern', lx, y + 8, on ? 21 : 17, on ? color : '#5a6285');
    if (!on) ellipse(ctx, lx, y + 8, 10, 12, 'rgba(16,20,50,0.45)');
  }
  ctx.restore();
}

export function drawPanel(ctx, x, y, w, h, fill = 'rgba(13,18,48,0.82)') {
  roundRect(ctx, x + 3, y + 6, w, h, 16);
  ctx.fillStyle = 'rgba(5,7,24,0.45)'; ctx.fill();
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,217,138,0.75)'; ctx.stroke();
}

export function drawButton(ctx, x, y, w, h, label, opts = {}) {
  const { hover = false, primary = true } = opts;
  ctx.save();
  roundRect(ctx, x - w / 2 + 3, y - h / 2 + 6, w, h, h / 2);
  ctx.fillStyle = 'rgba(5,7,24,0.5)'; ctx.fill();
  const grad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  if (primary) {
    grad.addColorStop(0, hover ? '#ffc978' : '#ffb84d');
    grad.addColorStop(1, hover ? '#f08a2c' : '#e8890c');
  } else {
    grad.addColorStop(0, hover ? '#3a4486' : '#2c3670');
    grad.addColorStop(1, '#1d2760');
  }
  roundRect(ctx, x - w / 2, y - h / 2 - (hover ? 2 : 0), w, h, h / 2);
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.ink; ctx.stroke();
  ctx.fillStyle = primary ? '#3a2205' : PALETTE.cream;
  ctx.font = `900 ${Math.round(h * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - (hover ? 2 : 0) + 1);
  ctx.restore();
}
