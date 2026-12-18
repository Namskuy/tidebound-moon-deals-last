// Mouse + keyboard input, scaled from CSS pixels to the 1280x800
// stage so clicks land where the cards are drawn at any window size.

import { W, H } from './config.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

export function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (e) => handlers.onMove(stagePoint(canvas, e)));
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handlers.onClick(stagePoint(canvas, e));
  });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
    handlers.onKey(e);
  });
}
