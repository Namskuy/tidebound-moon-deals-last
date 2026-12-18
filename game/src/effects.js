// Particles, floating damage numbers, screen shake and easing —
// the juice layer. Everything here is cosmetic and time-based.

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const clamp01 = (t) => Math.max(0, Math.min(1, t));

export class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.shakeAmt = 0;
    this.flash = null;
  }

  burst(x, y, color, count = 22, speed = 260) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.3 + Math.random() * 0.9);
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
        life: 0, ttl: 0.5 + Math.random() * 0.6,
        size: 2 + Math.random() * 5, color,
        shape: Math.random() < 0.4 ? 'shard' : 'dot',
        rot: Math.random() * Math.PI,
      });
    }
  }

  ring(x, y, color) {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      this.particles.push({
        x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300,
        life: 0, ttl: 0.45, size: 4, color, shape: 'shard', rot: a,
      });
    }
  }

  floater(x, y, text, color = '#fff6e3', size = 34) {
    this.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.15 });
  }

  shake(amount) { this.shakeAmt = Math.max(this.shakeAmt, amount); }
  screenFlash(color) { this.flash = { color, life: 0, ttl: 0.28 }; }

  update(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += 520 * dt; p.vx *= 0.985; p.rot += dt * 6;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);
    for (const f of this.floaters) { f.life += dt; f.y -= 56 * dt; }
    this.floaters = this.floaters.filter((f) => f.life < f.ttl);
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 42);
    if (this.flash) { this.flash.life += dt; if (this.flash.life > this.flash.ttl) this.flash = null; }
  }

  draw(ctx) {
    for (const p of this.particles) {
      const a = 1 - p.life / p.ttl;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      if (p.shape === 'shard') {
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.6); ctx.lineTo(p.size, p.size);
        ctx.lineTo(-p.size, p.size); ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    for (const f of this.floaters) {
      const t = f.life / f.ttl;
      const scale = easeOutBack(clamp01(f.life * 5));
      ctx.save();
      ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      ctx.translate(f.x, f.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${f.size}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(22,10,46,0.9)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
    if (this.flash) {
      ctx.save();
      ctx.globalAlpha = 0.32 * (1 - this.flash.life / this.flash.ttl);
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, 1280, 800);
      ctx.restore();
    }
  }
}
