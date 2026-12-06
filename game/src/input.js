// Pointer and keyboard input, translated into logical 1280x720 coordinates and actions.
// Clicks on the canvas become scene clicks; clicks on the inventory strip become item
// picks; Tab cycles the visible hotspots and Enter uses the focused one.
import { FIELD, HOTSPOTS, ITEMS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;
export const ACTION_MUTE = 8;
export const ACTION_TAB = 16;

export function createInput(canvas, world) {
  let actions = 0;
  let click = null;
  let hover = { x: -1, y: -1 };
  let focusIndex = -1;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    click = p;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') actions |= ACTION_PAUSE;
    else if (key === 'r' || key === 'R') actions |= ACTION_RESTART;
    else if (key === 'm' || key === 'M') actions |= ACTION_MUTE;
    else if (key === 'Tab') {
      actions |= ACTION_TAB;
      event.preventDefault();
    } else if (key === '1' || key === '2') {
      world.clickInventory(Number(key) - 1);
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeClick() {
    const taken = click;
    click = null;
    return taken;
  }

  /** The next visible hotspot in Tab order (cycles boat, oil, door, lamp). */
  function nextHotspot() {
    const state = world.state;
    const visible = HOTSPOTS.filter((h) => world.hotspotVisible(h));
    if (visible.length === 0) return null;
    focusIndex = (focusIndex + 1) % visible.length;
    return visible[focusIndex];
  }

  return { takeActions, takeClick, nextHotspot, hover };
}

export { ITEMS };
