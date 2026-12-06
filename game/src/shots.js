// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one sets the world to a
// fixed, honest state — the same states a player reaches — and a fixed ambient time, so
// the frame is what a real game looks like and the same seed always gives the same frame.
// No autopilot: the scenes are staged, not played, because a point-and-click game is
// staged by where Wren stands and what she carries.
import { DIALOGUE, STAND } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

/**
 * Set `world` to the named scene and return the screen to draw over it and the best
 * (fastest lighting, in seconds) to show. Any other name is the start scene.
 */
export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  if (name === 'play') {
    // Both objects carried, door still shut: three rings (door, lamp, tide pool),
    // a full inventory strip, Wren on the path, storm clock at 06:52.
    world.startGame();
    s.keyTaken = true;
    s.oilTaken = true;
    s.inventory = ['key', 'oil'];
    s.selected = 'key';
    s.dialogue = DIALOGUE.play;
    s.wren.x = 760;
    s.wren.targetX = 760;
    s.wren.facing = 1;
    s.time = 20;
    s.timeLeft = 412;
    s.elapsed = 68;
    s.clicks = 5;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'puzzle') {
    // The lighting: door open, Wren climbing the stair, the lamp about to catch.
    world.startGame();
    s.keyTaken = true;
    s.oilTaken = true;
    s.inventory = ['key', 'oil'];
    s.doorOpen = true;
    s.climbing = true;
    s.climbT = 0.9;
    s.dialogue = DIALOGUE.lampLit;
    s.wren.x = STAND.lamp;
    s.wren.targetX = STAND.lamp;
    s.time = 34;
    s.timeLeft = 356;
    s.elapsed = 124;
    s.clicks = 8;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // The light is lit: beam sweeping, the Meridian turning away, results panel.
    world.startGame();
    s.keyTaken = true;
    s.oilTaken = true;
    s.inventory = ['key', 'oil'];
    s.doorOpen = true;
    s.lampLit = true;
    s.dialogue = DIALOGUE.won;
    s.banner = 'The lamp is lit!';
    s.bannerT = 0.4;
    s.wren.x = STAND.lamp;
    s.wren.targetX = STAND.lamp;
    s.wren.facing = 1;
    s.time = 52;
    s.timeLeft = 298;
    s.elapsed = 182;
    s.clicks = 9;
    s.ship.x = 1060;
    s.ship.y = 422;
    s.beamAngle = -0.9;
    return { screen: SCREEN_WON, best: 164 };
  }
  // start: title over the fresh bay, all five rings glowing, storm clock full.
  s.time = 6;
  return { screen: SCREEN_TITLE, best: 0 };
}
