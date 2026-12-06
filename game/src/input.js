// input.js — pointer and keyboard routing. The canvas is 1280x720 and
// drawn 1:1, so client coordinates map straight onto game coordinates
// once the canvas's bounding box is subtracted.
// Mouse first; Tab cycles hotspots, Enter uses the focused one, 1/2 pick
// inventory, P/Esc pauses, R restarts, M mutes.

import { HOTSPOTS, INVENTORY } from './config.js';

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r + 14) return h;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  for (const slot of INVENTORY) {
    if (pointInRect(x, y, slot)) return slot;
  }
  return null;
}

// Wire the canvas and the keyboard to the callbacks the game provides.
// Callbacks: onTitleClick, onHotspot(id), onGround(x, y),
// onInventory(id), onPause(), onRestart(), onMute(), onFocusHotspot(id).
export function bindInput(canvas, cb) {
  let focused = -1; // index into HOTSPOTS, -1 means none

  function canvasPoint(ev) {
    const rect = canvas.getBoundingClientRect();
    return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
  }

  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = canvasPoint(ev);
    cb.onPointer(x, y);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Tab') {
      ev.preventDefault();
      focused = (focused + 1) % HOTSPOTS.length;
      cb.onFocusHotspot(HOTSPOTS[focused].id);
      return;
    }
    if (ev.key === 'Enter') {
      if (focused >= 0) cb.onHotspot(HOTSPOTS[focused].id);
      return;
    }
    const k = ev.key.toLowerCase();
    if (k === 'p' || k === 'escape') cb.onPause();
    else if (k === 'r') cb.onRestart();
    else if (k === 'm') cb.onMute();
    else if (k === '1') cb.onInventory('key');
    else if (k === '2') cb.onInventory('oil');
  });

  return {
    focusedHotspot() {
      return focused >= 0 ? HOTSPOTS[focused] : null;
    },
    clearFocus() {
      focused = -1;
    },
  };
}
