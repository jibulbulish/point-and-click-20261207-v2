// The world: Wren, the lighthouse, the puzzle chain and the storm clock. One scene, one
// goal — relight the lamp before the Meridian founders. All art positions are seeded, so a
// seed always paints the same bay; only the player's choices change what happens in it.
import { DIALOGUE, FIELD, HOTSPOTS, ITEMS, STAND, STORM_SECONDS, WREN } from './config.js';
import { createRandom, range, rangeF } from './random.js';

export const EVENT_CLICK = 1;
export const EVENT_PICKUP = 2;
export const EVENT_UNLOCK = 4;
export const EVENT_IGNITE = 8;
export const EVENT_WIN = 16;
export const EVENT_LOSE = 32;
export const EVENT_WRONG = 64;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

/** Seconds of standing still before Wren thinks aloud about what to do next. */
const HINT_AFTER = 24;
/** Seconds of the climb before the lamp catches. */
const CLIMB_SECONDS = 1.4;
/** Seconds of beam and fanfare before the results panel opens. */
const WIN_AFTER = 1.8;

function ambient(rng) {
  const clouds = [];
  for (let i = 0; i < 5; i += 1) {
    clouds.push({ x: range(rng, -100, 1280), y: range(rng, 60, 240), s: rangeF(rng, 0.7, 1.6), v: rangeF(rng, 4, 10) });
  }
  const gulls = [];
  for (let i = 0; i < 3; i += 1) {
    gulls.push({ x: range(rng, 0, 1280), y: range(rng, 90, 230), v: rangeF(rng, 26, 44), ph: rangeF(rng, 0, 6.28) });
  }
  const speckle = [];
  for (let i = 0; i < 130; i += 1) {
    speckle.push({ x: range(rng, 0, 1280), y: range(rng, 528, 596), r: rangeF(rng, 1, 3.2) });
  }
  const foam = [];
  for (let i = 0; i < 46; i += 1) {
    foam.push({ x: range(rng, 0, 1280), y: range(rng, 408, 512), l: rangeF(rng, 14, 46), ph: rangeF(rng, 0, 6.28) });
  }
  return { clouds, gulls, speckle, foam };
}

export function createWorld(rng) {
  const seedAmbient = ambient(rng);
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    timeLeft: STORM_SECONDS,
    elapsed: 0,
    clicks: 0,
    keyTaken: false,
    oilTaken: false,
    doorOpen: false,
    lampLit: false,
    inventory: [],
    selected: null,
    dialogue: DIALOGUE.start,
    banner: null,
    bannerT: 0,
    hintT: 0,
    wren: { x: WREN.startX, targetX: WREN.startX, walking: false, facing: -1, bob: 0 },
    pending: null,
    climbing: false,
    climbT: 0,
    winT: 0,
    ship: { x: 1020, y: 428, away: false },
    beamAngle: -0.6,
    rain: 0,
    best: 0,
    ...seedAmbient,
  };

  function reset() {
    const fresh = ambient(createRandom(7));
    Object.assign(state, {
      screen: SCREEN_TITLE,
      time: 0,
      timeLeft: STORM_SECONDS,
      elapsed: 0,
      clicks: 0,
      keyTaken: false,
      oilTaken: false,
      doorOpen: false,
      lampLit: false,
      inventory: [],
      selected: null,
      dialogue: DIALOGUE.start,
      banner: null,
      bannerT: 0,
      hintT: 0,
      wren: { x: WREN.startX, targetX: WREN.startX, walking: false, facing: -1, bob: 0 },
      pending: null,
      climbing: false,
      climbT: 0,
      winT: 0,
      ship: { x: 1020, y: 428, away: false },
      beamAngle: -0.6,
      rain: 0,
    }, fresh);
  }

  function say(line) {
    state.dialogue = line;
    state.hintT = 0;
  }

  function showBanner(text) {
    state.banner = text;
    state.bannerT = 0;
  }

  function walkTo(x, pendingId) {
    state.wren.targetX = Math.max(90, Math.min(1180, x));
    state.wren.walking = true;
    state.wren.facing = state.wren.targetX >= state.wren.x ? 1 : -1;
    state.pending = pendingId;
  }

  function act(id) {
    if (id === 'boat') {
      if (!state.keyTaken) {
        state.keyTaken = true;
        state.inventory.push('key');
        say(DIALOGUE.boat);
        showBanner('Brass key!');
        return EVENT_PICKUP;
      }
      say(DIALOGUE.boatDone);
      return EVENT_CLICK;
    }
    if (id === 'oil') {
      if (!state.oilTaken) {
        state.oilTaken = true;
        state.inventory.push('oil');
        say(DIALOGUE.oil);
        showBanner('Oil can!');
        return EVENT_PICKUP;
      }
      return EVENT_CLICK;
    }
    if (id === 'door') {
      if (!state.keyTaken) {
        say(DIALOGUE.doorLocked);
        return EVENT_WRONG;
      }
      if (!state.doorOpen) {
        state.doorOpen = true;
        state.selected = null;
        say(DIALOGUE.doorOpen);
        showBanner('Unlocked!');
        return EVENT_UNLOCK;
      }
      say(DIALOGUE.doorOpenAgain);
      return EVENT_CLICK;
    }
    if (id === 'lamp') {
      if (!state.doorOpen) {
        say(DIALOGUE.lampHigh);
        return EVENT_WRONG;
      }
      if (!state.oilTaken) {
        say(DIALOGUE.lampDry);
        return EVENT_WRONG;
      }
      if (!state.lampLit) {
        state.climbing = true;
        state.climbT = 0;
        state.selected = null;
        say(DIALOGUE.lampLit);
        return EVENT_IGNITE;
      }
      say(DIALOGUE.hintLamp);
      return EVENT_CLICK;
    }
    if (id === 'pool') {
      say(DIALOGUE.pool);
      return EVENT_CLICK;
    }
    return 0;
  }

  /** A hotspot is shown (ring + label) while it can still do something. */
  function hotspotVisible(h) {
    if (h.id === 'boat') return !state.keyTaken;
    if (h.id === 'oil') return !state.oilTaken;
    if (h.id === 'door') return !state.doorOpen;
    if (h.id === 'lamp') return !state.lampLit;
    return true; // The tide pool is always worth a look.
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      if (!hotspotVisible(h)) continue;
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= (h.r + 14) * (h.r + 14)) return h;
    }
    return null;
  }

  /** Click the scene at logical (x, y): walk, pick up, unlock or light. */
  function clickScene(x, y) {
    if (state.screen !== SCREEN_PLAY || state.climbing) return 0;
    state.clicks += 1;
    const hot = hotspotAt(x, y);
    if (hot) {
      // A selected item that does not belong here is a wrong use, not a walk.
      if (state.selected === 'key' && hot.id !== 'door') {
        say(DIALOGUE.wrongUse);
        state.selected = null;
        return EVENT_WRONG;
      }
      if (state.selected === 'oil' && hot.id !== 'lamp') {
        say(DIALOGUE.wrongUse);
        state.selected = null;
        return EVENT_WRONG;
      }
      walkTo(STAND[hot.id], hot.id);
      // Already standing there: act at once.
      if (Math.abs(state.wren.x - STAND[hot.id]) < 4) {
        state.wren.walking = false;
        state.pending = null;
        return act(hot.id);
      }
      return EVENT_CLICK;
    }
    // Empty ground: Wren strolls there.
    walkTo(x, null);
    return EVENT_CLICK;
  }

  /** Click an inventory slot (0 or 1): select or deselect that object. */
  function clickInventory(index) {
    if (state.screen !== SCREEN_PLAY) return 0;
    const item = ITEMS[index];
    if (!item || !state.inventory.includes(item.id)) return 0;
    state.clicks += 1;
    state.selected = state.selected === item.id ? null : item.id;
    return EVENT_CLICK;
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
  }

  function step(dt) {
    state.time += dt;
    if (state.banner) {
      state.bannerT += dt;
      if (state.bannerT > 2.2) state.banner = null;
    }
    for (const c of state.clouds) {
      c.x += c.v * dt;
      if (c.x > 1400) c.x = -260;
    }
    for (const g of state.gulls) {
      g.x += g.v * dt;
      if (g.x > 1340) {
        g.x = -60;
        g.y = 90 + ((g.y * 7 + 53) % 140);
      }
    }
    // The Meridian creeps toward the rocks; once lit she turns away.
    if (!state.lampLit) state.ship.x -= 3.2 * dt;
    else {
      state.ship.x += 26 * dt;
      state.ship.y -= 6 * dt;
    }
    // Rain thickens as the storm clock runs down.
    const frac = state.timeLeft / STORM_SECONDS;
    state.rain = state.lampLit ? 0 : Math.max(0, Math.min(0.85, (0.55 - frac) * 1.6));
    if (state.lampLit) state.beamAngle += dt * 0.45;

    if (state.screen === SCREEN_TITLE) return;
    if (state.screen !== SCREEN_PLAY) return;

    state.timeLeft -= dt;
    state.elapsed += dt;
    state.hintT += dt;
    if (state.hintT > HINT_AFTER) {
      state.hintT = 0;
      if (!state.keyTaken) say(DIALOGUE.hintBoat);
      else if (!state.oilTaken) say(DIALOGUE.hintOil);
      else if (!state.doorOpen) say(DIALOGUE.hintDoor);
      else if (!state.lampLit) say(DIALOGUE.hintLamp);
    }

    const w = state.wren;
    if (w.walking) {
      const dir = Math.sign(w.targetX - w.x);
      w.x += dir * WREN.speed * dt;
      w.bob += dt * 11;
      if ((dir > 0 && w.x >= w.targetX) || (dir < 0 && w.x <= w.targetX)) {
        w.x = w.targetX;
        w.walking = false;
        w.bob = 0;
      }
    }

    if (!w.walking && state.pending) {
      const id = state.pending;
      state.pending = null;
      const ev = act(id);
      if (ev) pendingEvent |= ev;
      return;
    }

    if (state.climbing) {
      state.climbT += dt;
      if (state.climbT >= CLIMB_SECONDS) {
        state.climbing = false;
        state.lampLit = true;
        showBanner('The lamp is lit!');
        say(DIALOGUE.won);
        pendingEvent |= EVENT_WIN;
      }
      return;
    }

    if (state.lampLit) {
      state.winT += dt;
      if (state.winT >= WIN_AFTER) {
        state.screen = SCREEN_WON;
        if (state.best === 0 || state.elapsed < state.best) state.best = Math.round(state.elapsed);
      }
      return;
    }

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_LOST;
      pendingEvent |= EVENT_LOSE;
    }
  }

  let pendingEvent = 0;
  function takeEvents() {
    const ev = pendingEvent;
    pendingEvent = 0;
    return ev;
  }

  return {
    state,
    reset,
    startGame,
    step,
    takeEvents,
    clickScene,
    clickInventory,
    hotspotAt,
    hotspotVisible,
    setBest(v) { state.best = v; },
  };
}
