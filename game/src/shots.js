// shots.js — deterministic scenes for the screenshots (?shot=…&seed=7).
// Each shot sets the world to a fixed, readable moment of the game, then
// the frame is captured once window.__shotReady is true. Nothing here
// plays; it only poses.

import { SHOTS } from './config.js';

export function applyShot(world, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  // Start from the shot's own state, then lay it over a fresh world.
  if (shot.screen) world.screen = shot.screen;
  if (shot.dialogue) world.dialogue = shot.dialogue;
  if (shot.keyTaken !== undefined) world.keyTaken = shot.keyTaken;
  if (shot.oilTaken !== undefined) world.oilTaken = shot.oilTaken;
  if (shot.doorOpen !== undefined) world.doorOpen = shot.doorOpen;
  if (shot.lampLit !== undefined) world.lampLit = shot.lampLit;
  if (shot.inventory) world.inventory = [...shot.inventory];
  if (shot.selected !== undefined) world.selected = shot.selected;
  if (shot.timeLeft !== undefined) world.timeLeft = shot.timeLeft;
  if (shot.clicks !== undefined) world.clicks = shot.clicks;
  if (shot.elapsed !== undefined) world.elapsed = shot.elapsed;
  if (shot.wrenX !== undefined) {
    world.wren.x = shot.wrenX;
    world.wren.targetX = shot.wrenX;
  }
  if (shot.wrenY !== undefined) {
    world.wren.y = shot.wrenY;
    world.wren.targetY = shot.wrenY;
  }
  if (shot.climbing !== undefined) world.climbing = shot.climbing;
  if (shot.shipTurned !== undefined) world.shipTurned = shot.shipTurned;
  // Let the ambient sim settle so clouds, gulls and waves sit mid-scene.
  world.ambient.t = 6.5;
  if (shot.screen === 'won') {
    // Pose the beam nearly level so it sweeps the sky above the win panel.
    world.ambient.t = 2.2;
    world.shipX = 700;
  }
  return true;
}
