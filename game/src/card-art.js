// Cards are the hero sprites: layered frame, painted art window with
// a creature built from silhouette + shading + suit features, a huge
// cost gem, and attack/health numerals readable at thumbnail size.

import { SUITS, PALETTE } from './config.js';
import { drawSuitShape } from './art.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A creature portrait: body silhouette by tier, suit features on top
// (flame mane, leaf antlers, bolt ears, fins), determined eyes,
// rim light on the prism side, contact shadow beneath.
export function drawCreature(ctx, card, cx, cy, size, t = 0) {
  const suit = SUITS[card.suit];
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 2.2 + card.tier) * 2.5 * s);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(10,4,28,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 52, 44, 10, 0, 0, Math.PI * 2); ctx.fill();

  const bodyGrad = ctx.createLinearGradient(-45, -50, 45, 55);
  bodyGrad.addColorStop(0, suit.light);
  bodyGrad.addColorStop(0.5, suit.main);
  bodyGrad.addColorStop(1, suit.deep);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (card.tier === 1) {           // round imp / sprite
    ctx.ellipse(0, 8, 40, 44, 0, 0, Math.PI * 2);
  } else if (card.tier === 2) {    // hound / warden beast
    ctx.moveTo(-48, 34);
    ctx.bezierCurveTo(-52, -8, -26, -34, 4, -36);
    ctx.bezierCurveTo(38, -38, 54, -12, 50, 22);
    ctx.lineTo(42, 50); ctx.lineTo(-38, 50); ctx.closePath();
  } else if (card.tier === 3) {    // tall dancer / serpent
    ctx.moveTo(0, -56);
    ctx.bezierCurveTo(34, -44, 40, 6, 30, 52);
    ctx.lineTo(-30, 52);
    ctx.bezierCurveTo(-40, 6, -34, -44, 0, -56);
    ctx.closePath();
  } else {                          // titan / leviathan bulk
    ctx.moveTo(-52, 52);
    ctx.bezierCurveTo(-58, -22, -30, -54, 0, -56);
    ctx.bezierCurveTo(30, -54, 58, -22, 52, 52);
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  // Belly light + rim highlight toward the prism.
  ctx.fillStyle = 'rgba(255,246,227,0.35)';
  ctx.beginPath(); ctx.ellipse(4, 30, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,227,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 2, 42, -1.15, -0.25); ctx.stroke();

  // Suit features.
  ctx.lineWidth = 3.5;
  if (card.suit === 'ember') {
    for (let i = -2; i <= 2; i++) {
      const fx = i * 17, fh = 34 - Math.abs(i) * 6 + Math.sin(t * 6 + i) * 4;
      const fg = ctx.createLinearGradient(fx, -34, fx, -34 - fh);
      fg.addColorStop(0, '#ff5a36'); fg.addColorStop(1, '#ffd23e');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(fx - 11, -30);
      ctx.quadraticCurveTo(fx - 4, -34 - fh * 0.6, fx + 3, -36 - fh);
      ctx.quadraticCurveTo(fx + 12, -34 - fh * 0.5, fx + 11, -30);
      ctx.closePath(); ctx.fill();
    }
  } else if (card.suit === 'thorn') {
    ctx.strokeStyle = '#0c5a2e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 18, -40);
      ctx.quadraticCurveTo(dir * 44, -62, dir * 52, -88); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dir * 34, -54);
      ctx.quadraticCurveTo(dir * 52, -58, dir * 62, -72); ctx.stroke();
      ctx.fillStyle = '#a7f36d';
      ctx.beginPath(); ctx.ellipse(dir * 54, -88, 11, 6, dir * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(dir * 64, -70, 9, 5, dir * 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (card.suit === 'bolt') {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#f5c518';
      ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dir * 20, -38); ctx.lineTo(dir * 52, -86);
      ctx.lineTo(dir * 40, -34); ctx.lineTo(dir * 58, -30);
      ctx.lineTo(dir * 30, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    drawSuitShape(ctx, 'bolt', 0, -62, 17, '#fff3a3');
  } else { // tide fins + crest droplet
    for (const dir of [-1, 1]) {
      ctx.fillStyle = 'rgba(139,233,255,0.85)';
      ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dir * 34, -6);
      ctx.quadraticCurveTo(dir * 74, -26, dir * 78, 14);
      ctx.quadraticCurveTo(dir * 54, 20, dir * 36, 26);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    drawSuitShape(ctx, 'tide', 0, -66, 16, '#8be9ff');
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [bx, by, br] of [[-30, 34, 6], [34, 22, 8], [22, 44, 5]]) {
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Face: big determined eyes, brows, mouth by tier.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#fff6e3';
    ctx.beginPath(); ctx.ellipse(dir * 17, -8, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(dir * 15, -6, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(dir * 13, -9, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dir * 27, -26); ctx.lineTo(dir * 7, -19); ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4;
  ctx.beginPath();
  if (card.tier >= 3) { ctx.arc(0, 16, 13, Math.PI * 0.15, Math.PI * 0.85); }
  else { ctx.moveTo(-10, 18); ctx.quadraticCurveTo(0, 12, 12, 18); }
  ctx.stroke();
  if (card.tier >= 2) { // fangs
    ctx.fillStyle = '#fff6e3';
    for (const fx of [-9, 9]) {
      ctx.beginPath(); ctx.moveTo(fx - 4, 17); ctx.lineTo(fx + 4, 17);
      ctx.lineTo(fx, 27); ctx.closePath(); ctx.fill();
    }
  }
  // Arms / claws.
  ctx.strokeStyle = suit.deep; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dir * 38, 16);
    ctx.quadraticCurveTo(dir * 56, 26, dir * 52, 44); ctx.stroke();
  }
  ctx.restore();
}

// Full card. opts: {rot, faceDown, playable, selected, dim, hp, atk,
// aegis, bonus, t}. Centered at x,y.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.rot || 0);
  // Contact shadow + selection glow.
  ctx.fillStyle = 'rgba(10,4,28,0.5)';
  roundRect(ctx, -w / 2 + 5, -h / 2 + 9, w, h, 16); ctx.fill();
  if (opts.selected || opts.playable) {
    ctx.shadowColor = opts.selected ? '#ffcf5c' : suit.glow;
    ctx.shadowBlur = opts.selected ? 34 : 18;
  }
  const frame = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  frame.addColorStop(0, suit.light);
  frame.addColorStop(0.45, suit.main);
  frame.addColorStop(1, suit.deep);
  ctx.fillStyle = frame;
  roundRect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.selected ? '#fff6e3' : PALETTE.ink;
  ctx.lineWidth = opts.selected ? 5 : 3.5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.65)'; ctx.lineWidth = 2;
  roundRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 12); ctx.stroke();

  if (opts.faceDown) {
    ctx.fillStyle = '#2a1454';
    roundRect(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 10); ctx.fill();
    const cx = 0, cy = 0;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#b04dff';
    ctx.fillRect(-w * 0.2, -w * 0.2, w * 0.4, w * 0.4);
    ctx.restore();
    drawSuitShape(ctx, 'bolt', 0, 0, w * 0.16, '#ffcf5c');
    ctx.restore();
    return;
  }

  // Art window: painted sky shard behind the creature.
  const aw = w - 24, ah = h * 0.35, ay = -h / 2 + 66;
  const sky = ctx.createLinearGradient(0, ay, 0, ay + ah);
  sky.addColorStop(0, '#1b0f3d'); sky.addColorStop(0.7, suit.deep);
  sky.addColorStop(1, suit.main);
  ctx.save();
  roundRect(ctx, -aw / 2, ay, aw, ah, 10); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(-aw / 2, ay, aw, ah);
  ctx.fillStyle = 'rgba(255,246,227,0.8)';
  for (let i = 0; i < 9; i++) {
    const sx = -aw / 2 + ((i * 37) % aw), sy = ay + ((i * 23) % (ah * 0.6));
    ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = suit.glow;
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.arc(aw * 0.28, ay + ah * 0.3, aw * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  drawCreature(ctx, card, 0, ay + ah * 0.58, ah * 1.02, opts.t || 0);
  ctx.restore();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
  roundRect(ctx, -aw / 2, ay, aw, ah, 10); ctx.stroke();

  // Name strip, clear of the cost gem and suit shape, shrunk to fit.
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, -w / 2 + 8, -h / 2 + 36, w - 16, 25, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  let nameSize = Math.max(12, w * 0.1);
  ctx.font = `900 ${nameSize}px "Trebuchet MS", Verdana, sans-serif`;
  while (ctx.measureText(card.name.toUpperCase()).width > w - 28 && nameSize > 8) {
    nameSize -= 0.5;
    ctx.font = `900 ${nameSize}px "Trebuchet MS", Verdana, sans-serif`;
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name.toUpperCase(), 0, -h / 2 + 49);

  // Keyword tag.
  const tagY = ay + ah - 8;
  ctx.fillStyle = PALETTE.ink;
  roundRect(ctx, -38, tagY - 11, 76, 22, 11); ctx.fill();
  ctx.fillStyle = suit.glow;
  ctx.font = '900 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(card.keyword.toUpperCase(), 0, tagY + 1);

  // Cost gem (top-left, overlaps frame) with suit shape beneath.
  const gemX = -w / 2 + 21, gemY = -h / 2 + 19;
  const gem = ctx.createRadialGradient(gemX - 6, gemY - 8, 4, gemX, gemY, 26);
  gem.addColorStop(0, '#c8f7ff'); gem.addColorStop(0.55, '#4361ee'); gem.addColorStop(1, '#1b0f3d');
  ctx.fillStyle = gem;
  ctx.beginPath(); ctx.arc(gemX, gemY, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(card.cost), gemX, gemY + 2);
  drawSuitShape(ctx, card.suit, w / 2 - 20, -h / 2 + 19, 15, suit.glow);

  // Attack (sword, bottom-left) and health (heart, bottom-right).
  const atk = opts.atk ?? card.atk;
  const hp = opts.hp ?? card.hp;
  statBadge(ctx, -w / 2 + 23, h / 2 - 23, atk, '#ffcf5c', 'sword', (opts.bonus || 0) > 0);
  statBadge(ctx, w / 2 - 23, h / 2 - 23, hp, hp < card.hp ? '#ff4d6d' : '#3ddc97', 'heart', (opts.bonus || 0) > 0);
  if (opts.aegis) {
    ctx.fillStyle = 'rgba(139,233,255,0.92)';
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.5;
    ctx.beginPath();
    const sy = h / 2 - 23;
    ctx.moveTo(0, sy - 19); ctx.lineTo(15, sy - 12);
    ctx.lineTo(15, sy + 3); ctx.quadraticCurveTo(15, sy + 14, 0, sy + 19);
    ctx.quadraticCurveTo(-15, sy + 14, -15, sy + 3);
    ctx.lineTo(-15, sy - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(22,10,46,0.45)';
    roundRect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
  }
  ctx.restore();
}

function statBadge(ctx, x, y, value, color, kind, boosted) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(10,4,28,0.55)';
  ctx.beginPath(); ctx.arc(3, 4, 21, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(-7, -9, 4, 0, 0, 27);
  g.addColorStop(0, '#fff6e3'); g.addColorStop(0.45, color); g.addColorStop(1, '#8a5a00');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = boosted ? '#ffffff' : PALETTE.ink;
  ctx.lineWidth = boosted ? 4.5 : 3.5; ctx.stroke();
  // Tiny sword / heart glyph behind the numeral.
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = PALETTE.ink;
  if (kind === 'sword') {
    ctx.save(); ctx.rotate(0.7);
    ctx.fillRect(-2.5, -19, 5, 26); ctx.fillRect(-10, 5, 20, 4.5);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-19, 0, -13, -16, 0, -7);
    ctx.bezierCurveTo(13, -16, 19, 0, 0, 15);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '900 31px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(value), 0, 2);
  ctx.restore();
}
