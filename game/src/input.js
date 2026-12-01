// Keyboard and mouse: WASD or arrows to walk, hold the mouse to walk toward
// the cursor, Space or click to start, P to pause, R to play again.
import { ARENA } from './config.js';

export const ACTION_NONE = 0;
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

const KEY_DIRECTION = {
  ArrowUp: [0, -1], KeyW: [0, -1],
  ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0],
  ArrowRight: [1, 0], KeyD: [1, 0],
};

export function createInput(canvas) {
  const keys = new Set();
  let actions = ACTION_NONE;
  let mouseHeld = false;
  let mouseX = ARENA.width / 2;
  let mouseY = ARENA.height / 2;

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / ARENA.width, rect.height / ARENA.height);
    const offsetX = (rect.width - ARENA.width * scale) / 2;
    const offsetY = (rect.height - ARENA.height * scale) / 2;
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyR') {
      actions |= ACTION_RESTART;
    }
    if (KEY_DIRECTION[event.code]) {
      keys.add(event.code);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    mouseHeld = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    mouseX = point.x;
    mouseY = point.y;
    mouseHeld = true;
    actions |= ACTION_CONFIRM;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event.clientX, event.clientY);
    mouseX = point.x;
    mouseY = point.y;
  });
  canvas.addEventListener('pointerup', () => {
    mouseHeld = false;
  });
  canvas.addEventListener('pointercancel', () => {
    mouseHeld = false;
  });

  // The wish for this frame: keys first, else the held mouse's pull.
  function direction(keeper) {
    let x = 0;
    let y = 0;
    for (const code of keys) {
      const d = KEY_DIRECTION[code];
      if (d) { x += d[0]; y += d[1]; }
    }
    if (x === 0 && y === 0 && mouseHeld) {
      const dx = mouseX - keeper.x;
      const dy = mouseY - keeper.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) { x = dx / dist; y = dy / dist; }
    }
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    return { x, y };
  }

  function takeActions() {
    const taken = actions;
    actions = ACTION_NONE;
    return taken;
  }

  return { direction, takeActions };
}
