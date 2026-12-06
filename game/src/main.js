// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between five screens: title, play, paused, won and lost.
//
// ?seed=N fixes the ambient scene. ?shot=start|play|puzzle|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_IGNITE, EVENT_LOSE, EVENT_PICKUP, EVENT_UNLOCK, EVENT_WIN, EVENT_WRONG } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_TAB, createInput } from './input.js';
import { createRenderer, SCREEN_LOST, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** The strip at the bottom of the screen is the inventory (y in logical pixels). */
const INVENTORY_TOP = 660;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

// A read-only handle for automated play-tests (screenshots and the harness never
// need it): the live world state, so a test can assert the puzzle chain end to end.
window.__game = { state: world.state, version: 1 };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  // The play-test handle also reports the app-level screen (title/play/paused/won/lost).
  window.__game.appScreen = () => screen;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp before the storm clock runs out.');
  }

  function playEvent(ev) {
    if (ev & EVENT_PICKUP) audio.pickup();
    if (ev & EVENT_UNLOCK) audio.unlockSound();
    if (ev & EVENT_IGNITE) audio.ignite();
    if (ev & EVENT_WIN) {
      audio.win();
      if (world.state.best > 0 && world.state.best < best) {
        best = world.state.best;
        saveBest(best);
      }
    }
    if (ev & EVENT_LOSE) audio.lose();
    if (ev & EVENT_WRONG) audio.wrong();
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && (screen === SCREEN_WON || screen === SCREEN_LOST)) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (actions & ACTION_TAB && screen === SCREEN_PLAY) {
      const hot = input.nextHotspot();
      if (hot) announce(`Hotspot: ${hot.label}. Press Enter to use it.`);
    }
  }

  function handleClick() {
    const click = input.takeClick();
    if (!click) return;
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (screen !== SCREEN_PLAY) {
      if (screen === SCREEN_WON || screen === SCREEN_LOST) startGame();
      return;
    }
    audio.click();
    if (click.y >= INVENTORY_TOP) {
      // Inventory strip: slots are 52x44 at x 130 and 194.
      const slot = click.x >= 130 && click.x < 182 ? 0 : click.x >= 194 && click.x < 246 ? 1 : -1;
      if (slot >= 0) world.clickInventory(slot);
      return;
    }
    world.clickScene(click.x, click.y);
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP);
      return;
    }
    if (screen === SCREEN_PAUSED) return;
    world.step(STEP);
    const ev = world.takeEvents();
    if (ev) playEvent(ev);
    if (world.state.screen === SCREEN_WON) {
      screen = SCREEN_WON;
      announce(`The light is lit. The Meridian is safe. ${Math.round(world.state.elapsed)} seconds.`);
    } else if (world.state.screen === SCREEN_LOST) {
      screen = SCREEN_LOST;
      announce('Too late. The Meridian struck the rocks.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the storm run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Wren and the Lantern of Lowtide. Click or press Space to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
