// main.js — the boot: build the world, run the fixed-step loop, route
// clicks and keys, and expose the handle the play-test reads.
// Wren & the Lantern of Lowtide — click to walk, click to use, light the lamp.

import { CANVAS_H, CANVAS_W } from './config.js';
import { audio } from './audio.js';
import { bindInput, hotspotAt, inventorySlotAt } from './input.js';
import { draw } from './render.js';
import { applyShot } from './shots.js';
import { TOP_BAR_H, BOTTOM_BAR_Y } from './config.js';
import {
  createWorld,
  restart,
  selectItem,
  startPlay,
  tick,
  togglePause,
  useHotspot,
  walkTo,
} from './world.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7') || 7;
const shotName = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
window.__game = { state: world, appScreen: () => world.screen };

if (shotName) {
  applyShot(world, shotName);
  // A shot poses the world and then sits still for the capture.
  window.__shotReady = true;
} else {
  window.__shotReady = false;
  // The flag flips once the first frame is painted.
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
}

function sfx(name) {
  audio.play(name);
}

function onPointer(x, y) {
  audio.unlock();
  if (world.screen === 'title') {
    world.clicks += 1;
    startPlay(world);
    sfx('blip');
    return;
  }
  if (world.screen === 'won' || world.screen === 'lost') {
    // A click on an end screen restarts, but only below the panel.
    if (y > 540) {
      world.clicks += 1;
      restart(world);
      sfx('blip');
    }
    return;
  }
  if (world.screen !== 'play') return;
  world.clicks += 1;

  // Inventory first: a click on a slot selects that object.
  const slot = inventorySlotAt(x, y);
  if (slot) {
    if (selectItem(world, slot.id)) sfx('blip');
    return;
  }
  // Hotspots next.
  const hot = hotspotAt(x, y);
  if (hot) {
    useHotspot(world, hot.id, sfx);
    input.clearFocus();
    return;
  }
  // Open ground: walk there. Clicks on the bars do nothing.
  if (y > TOP_BAR_H && y < BOTTOM_BAR_Y) {
    walkTo(world, x, y);
    sfx('step');
  }
}

const input = bindInput(canvas, {
  onPointer,
  onHotspot(id) {
    audio.unlock();
    if (world.screen !== 'play') return;
    world.clicks += 1;
    useHotspot(world, id, sfx);
  },
  onInventory(id) {
    audio.unlock();
    if (world.screen !== 'play') return;
    if (selectItem(world, id)) sfx('blip');
  },
  onPause() {
    audio.unlock();
    if (world.screen === 'play' || world.screen === 'paused') togglePause(world);
  },
  onRestart() {
    audio.unlock();
    if (world.screen !== 'title') restart(world);
  },
  onMute() {
    audio.unlock();
    const muted = audio.toggleMute();
    world.banner = muted ? 'Sound off — M to turn it back on' : 'Sound on';
    world.bannerFor = 2;
  },
  onFocusHotspot() {
    // The focused ring is drawn by render; nothing else to do.
  },
});

// Fixed-step loop: the world advances in 1/60 slices, the frame paints
// whatever the world holds. Shot mode renders once and stops ticking.
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotName) {
    acc += dt;
    while (acc >= 1 / 60) {
      tick(world, 1 / 60);
      acc -= 1 / 60;
    }
  } else {
    // Shots still want the sea and clouds to breathe a little.
    world.ambient.t += dt;
  }
  const focused = input.focusedHotspot();
  draw(ctx, world, { focusedId: focused ? focused.id : null });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// The win fanfare plays the moment the lamp catches.
let fanfarePlayed = false;
setInterval(() => {
  if (world.lampLit && !fanfarePlayed) {
    fanfarePlayed = true;
    sfx('win');
  }
  if (!world.lampLit) fanfarePlayed = false;
}, 200);
