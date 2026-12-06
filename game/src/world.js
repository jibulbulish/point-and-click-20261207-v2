// world.js — the game's state and its rules: the puzzle chain, the
// inventory, the storm clock, Wren's walk, the ship, the rain and the
// idle hints. Rendering never touches this; it only reads it.

import {
  BOTTOM_BAR_Y,
  HINTS,
  IDLE_HINT_SECONDS,
  LINES,
  SHIP,
  STORM_SECONDS,
  WREN,
  rankFor,
} from './config.js';

export function createWorld(seed = 7) {
  return {
    seed,
    screen: 'title', // title | play | paused | won | lost
    timeLeft: STORM_SECONDS,
    elapsed: 0,
    clicks: 0,
    // Puzzle flags, in the order the player earns them.
    keyTaken: false,
    oilTaken: false,
    doorOpen: false,
    lampLit: false,
    inventory: [],
    selected: null,
    dialogue: LINES.intro,
    poolIndex: 0,
    // Wren's walk: she heads for (targetX, targetY) at WREN.speed.
    wren: { x: WREN.startX, y: WREN.startY, targetX: WREN.startX, targetY: WREN.startY, facing: 1, bob: 0 },
    // The climb up the tower wall, 0..1, once the lamp catches.
    climbing: 0,
    climbDone: false,
    // The ship's drift toward the rocks; turned when the lamp lights.
    shipX: SHIP.startX,
    shipTurned: false,
    // Ambient sim: clouds, gulls, waves and rain all read the clock.
    ambient: { t: 0, gulls: [], clouds: [], waves: [], rain: [] },
    idleFor: 0,
    wonAt: null,
    banner: null, // short-lived banner text over the scene
    bannerFor: 0,
  };
}

// --- starting, pausing, restarting -------------------------------------

export function startPlay(world) {
  world.screen = 'play';
  world.dialogue = LINES.intro;
  world.idleFor = 0;
}

export function togglePause(world) {
  if (world.screen === 'play') world.screen = 'paused';
  else if (world.screen === 'paused') world.screen = 'play';
}

export function restart(world) {
  const fresh = createWorld(world.seed);
  // Keep the seed so a restarted game looks the same.
  Object.assign(world, fresh);
  world.screen = 'play';
  world.dialogue = LINES.intro;
}

// --- inventory -----------------------------------------------------------

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function selectItem(world, id) {
  if (!hasItem(world, id)) return false;
  world.selected = world.selected === id ? null : id;
  return true;
}

// --- the puzzle chain ----------------------------------------------------

// What happens when the player clicks a hotspot. Returns nothing; it sets
// dialogue, inventory and flags, and plays its sound through `sfx` when given.
export function useHotspot(world, id, sfx) {
  const say = (line) => {
    world.dialogue = line;
  };
  const chime = () => sfx && sfx('pickup');
  switch (id) {
    case 'boat': {
      if (!world.keyTaken) {
        world.keyTaken = true;
        world.inventory.push('key');
        say(LINES.takeKey);
        chime();
      } else {
        say(LINES.boatEmpty);
      }
      break;
    }
    case 'oil': {
      if (!world.oilTaken) {
        world.oilTaken = true;
        world.inventory.push('oil');
        say(LINES.takeOil);
        chime();
      } else {
        say(LINES.oilEmpty);
      }
      break;
    }
    case 'door': {
      if (world.doorOpen) {
        say(LINES.doorAlreadyOpen);
      } else if (!hasItem(world, 'key')) {
        say(LINES.doorLocked);
        sfx && sfx('refuse');
      } else if (world.selected === 'oil') {
        say(LINES.doorWrongItem);
        sfx && sfx('refuse');
      } else {
        world.doorOpen = true;
        world.selected = null;
        say(LINES.doorOpen);
        sfx && sfx('unlock');
      }
      break;
    }
    case 'lamp': {
      if (!world.doorOpen) {
        say(LINES.lampTooHigh);
        sfx && sfx('refuse');
      } else if (!hasItem(world, 'oil')) {
        say(LINES.lampDry);
        sfx && sfx('refuse');
      } else {
        world.lampLit = true;
        world.shipTurned = true;
        world.climbing = 0.0001; // the climb begins
        say(LINES.lampLight);
        sfx && sfx('lamp');
      }
      break;
    }
    case 'pool': {
      say(LINES.pool[world.poolIndex % LINES.pool.length]);
      world.poolIndex += 1;
      sfx && sfx('blip');
      break;
    }
    default:
      break;
  }
}

// Clicking open ground sends Wren walking there.
export function walkTo(world, x, y) {
  const w = world.wren;
  w.targetX = Math.max(WREN.minX, Math.min(WREN.maxX, x));
  w.targetY = Math.max(WREN.minY, Math.min(WREN.maxY, y));
  if (Math.abs(w.targetX - w.x) > 4) w.facing = w.targetX >= w.x ? 1 : -1;
  world.idleFor = 0;
}

// --- the tick ------------------------------------------------------------

// Advance the world by dt seconds. Only runs while the screen is 'play'.
export function tick(world, dt) {
  if (world.screen !== 'play') return;
  world.elapsed += dt;
  world.ambient.t += dt;

  // The storm clock runs down; at zero the Meridian is lost.
  if (!world.lampLit) {
    world.timeLeft -= dt;
    if (world.timeLeft <= 0) {
      world.timeLeft = 0;
      world.screen = 'lost';
      world.dialogue = LINES.lose;
      return;
    }
  }

  // Wren walks toward her target, bobbing as she goes.
  const w = world.wren;
  const dx = w.targetX - w.x;
  const dy = w.targetY - w.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 3) {
    const step = Math.min(dist, WREN.speed * dt);
    w.x += (dx / dist) * step;
    w.y += (dy / dist) * step;
    w.bob += dt * 11;
    world.idleFor = 0;
  } else {
    w.bob = 0;
    world.idleFor += dt;
    // Idle too long and Wren thinks aloud, pointing at the next step.
    if (world.idleFor > IDLE_HINT_SECONDS) {
      world.idleFor = 0;
      world.dialogue = nextHint(world);
    }
  }

  // The Meridian creeps toward the rocks until the lamp turns her away.
  if (!world.shipTurned) {
    world.shipX = Math.min(SHIP.rocksX, world.shipX + SHIP.speed * dt);
  } else {
    world.shipX = Math.max(SHIP.startX - 260, world.shipX - SHIP.speed * 4 * dt);
  }

  // The climb: Wren rises up the tower wall, then the win screen lands.
  if (world.climbing > 0 && !world.climbDone) {
    world.climbing = Math.min(1, world.climbing + dt / 2.6);
    if (world.climbing >= 1) {
      world.climbDone = true;
      world.screen = 'won';
      world.wonAt = world.elapsed;
      world.dialogue = LINES.win;
    }
  }

  if (world.bannerFor > 0) {
    world.bannerFor -= dt;
    if (world.bannerFor <= 0) world.banner = null;
  }
}

export function nextHint(world) {
  if (!world.keyTaken) return HINTS.needKey;
  if (!world.oilTaken) return HINTS.needOil;
  if (!world.doorOpen) return HINTS.needDoor;
  return HINTS.needLamp;
}

// Rain thickens as the storm clock runs down: 0 at full time, 1 at zero.
export function rainLevel(world) {
  return Math.max(0, Math.min(1, 1 - world.timeLeft / STORM_SECONDS));
}

export function rank(world) {
  return rankFor(Math.round(world.timeLeft));
}

export function clockText(world) {
  const total = Math.max(0, Math.ceil(world.timeLeft));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function playSeconds(world) {
  return Math.round(world.elapsed);
}
