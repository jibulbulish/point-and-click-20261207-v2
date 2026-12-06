// config.js — every number the game tunes by: canvas size, colours, hotspot
// geometry, dialogue lines, the storm clock and the win ranks.
// Wren & the Lantern of Lowtide — a dusk bay, one lighthouse, one lamp to light.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The storm gives Wren eight minutes. The chain takes a first-time player
// about two, so the clock is pressure, not a wall.
export const STORM_SECONDS = 480;

// Layout bands: top bar, the painted scene, the bottom bar.
export const TOP_BAR_H = 40;
export const BOTTOM_BAR_Y = 656;
export const SCENE_BOTTOM = 656;

// Dusk palette — indigo sky melting into a low orange sun.
export const COLORS = {
  skyTop: '#2b2350',
  skyMid: '#6b4a7d',
  skyLow: '#e07a4a',
  horizonGlow: '#f2a65e',
  sunCore: '#ffd98a',
  sunRim: '#ff9d5c',
  seaDeep: '#274b63',
  seaShallow: '#3f7d8c',
  seaGlint: '#f2a65e',
  sand: '#c9a06b',
  sandDark: '#a87f4e',
  path: '#d9b47e',
  grass: '#5d7a4a',
  cottageWall: '#e8dcc3',
  cottageRoof: '#8a4a3a',
  cottageGlow: '#ffd98a',
  jettyWood: '#6e4f30',
  jettyWoodDark: '#54391f',
  boatHull: '#7a3b2e',
  boatTrim: '#e8dcc3',
  towerWhite: '#f2ead8',
  towerRed: '#a83c2e',
  towerRoof: '#3a3348',
  lampGlass: '#ffe9a8',
  wrenCloak: '#2e6f6a',
  wrenCloakDark: '#20504c',
  wrenSkin: '#f2c9a0',
  wrenHair: '#4a2f1d',
  wrenScarf: '#c0392b',
  ring: '#ffe9a8',
  ringDim: 'rgba(255,233,168,0.55)',
  panel: 'rgba(20,16,38,0.88)',
  panelSolid: '#17122e',
  ink: '#f2ead8',
  inkDim: '#c9bfa5',
  accent: '#ffd98a',
};

// Hotspots: what the player can click, where they sit, how big their ring is.
// The lamp hangs high in the tower, the door at its foot; the boat and the
// oil can ride the jetty; the tide pool is only for looking.
export const HOTSPOTS = [
  { id: 'lamp', label: 'The lamp', x: 905, y: 128, r: 34 },
  { id: 'boat', label: 'Old rowboat', x: 655, y: 548, r: 36 },
  { id: 'oil', label: 'Oil can', x: 470, y: 522, r: 30 },
  { id: 'door', label: 'Lighthouse door', x: 905, y: 566, r: 34 },
  { id: 'pool', label: 'Tide pool', x: 300, y: 615, r: 34 },
];

// Inventory: two slots in the bottom bar; slot 0 is the key, slot 1 the oil.
export const INVENTORY = [
  { id: 'key', label: 'Brass key', x: 116, y: 664, w: 80, h: 48 },
  { id: 'oil', label: 'Oil can', x: 204, y: 664, w: 80, h: 48 },
];

// Where Wren starts, how fast she walks, how tall she stands.
export const WREN = {
  startX: 560,
  startY: 610,
  speed: 260, // px per second
  height: 74,
  // She never walks into the sea or off the path's edge.
  minX: 60,
  maxX: 1220,
  minY: 560,
  maxY: 640,
};

// The ship Meridian creeps from open water toward the rocks while the
// clock runs; when the lamp lights she turns for open water instead.
export const SHIP = {
  startX: 620,
  startY: 428,
  rocksX: 1010,
  speed: 9, // px per second toward the rocks
};

// Dialogue: what Wren says, and the hint she thinks aloud when idle.
export const LINES = {
  intro:
    'The Meridian is coming in too close — and the lamp is dark. Eight minutes till the storm hits.',
  takeKey: 'The brass key, right where Old Tam left it. The lighthouse door next.',
  takeOil: 'Oil can, full to the brim. The lamp will drink well tonight.',
  boatEmpty: 'Nothing left in the boat but a bailer and old rope.',
  oilEmpty: 'Nothing left on the jetty but seaweed and gull prints.',
  doorLocked:
    'Locked fast. The key has to be out here somewhere — the old rowboat, maybe.',
  doorWrongItem: 'Oil will not turn this lock. It wants the brass key.',
  doorOpen: 'The lock gives with a clunk! Up the stairs — the lamp room waits.',
  doorAlreadyOpen: 'The door stands open. The lamp room is up the stairs.',
  lampTooHigh: 'Too high to reach from here — the door first.',
  lampDry: 'The lamp is dry as bone. It needs oil before it will catch.',
  lampLight: 'Burn, little sun — burn!',
  pool: [
    'A starfish, two whelks, and one very smug crab.',
    'The crab waves a claw. I wave back. Fair is fair.',
    'Low tide leaves the best treasures.',
  ],
  walkTo: 'On my way.',
  win: 'The beam is out! The Meridian sees it — she is turning away!',
  lose: 'The storm took the Meridian… The light came too late.',
};

export const HINTS = {
  needKey: 'The rowboat first — Tam always hid the key there.',
  needOil: 'Oil for the lamp — check the jetty, by the old rowboat.',
  needDoor: 'Key in hand, oil in hand — the lighthouse door next.',
  needLamp: 'The door is open. The lamp is waiting, up the stairs.',
};

// How long Wren stands still before she thinks aloud.
export const IDLE_HINT_SECONDS = 14;

// Win ranks, by how much storm time is left when the lamp catches.
export const RANKS = [
  { minLeft: 300, name: 'MASTER KEEPER' },
  { minLeft: 120, name: 'KEEPER OF THE LIGHT' },
  { minLeft: 30, name: 'LAMP LIGHTER' },
  { minLeft: 0, name: 'APPRENTICE' },
];

export function rankFor(secondsLeft) {
  for (const r of RANKS) if (secondsLeft >= r.minLeft) return r.name;
  return 'APPRENTICE';
}

// The four deterministic screenshot scenes (?shot=…&seed=7).
export const SHOTS = {
  start: {
    screen: 'title',
    dialogue: LINES.intro,
  },
  play: {
    screen: 'play',
    keyTaken: true,
    oilTaken: true,
    inventory: ['key', 'oil'],
    selected: 'key',
    timeLeft: 412,
    dialogue: HINTS.needDoor,
    wrenX: 700,
    wrenY: 600,
  },
  puzzle: {
    screen: 'play',
    keyTaken: true,
    oilTaken: true,
    doorOpen: true,
    inventory: ['key', 'oil'],
    selected: 'oil',
    timeLeft: 240,
    dialogue: LINES.lampLight,
    climbing: 0.45,
  },
  end: {
    screen: 'won',
    keyTaken: true,
    oilTaken: true,
    doorOpen: true,
    lampLit: true,
    inventory: ['key', 'oil'],
    timeLeft: 182,
    clicks: 9,
    elapsed: 298,
    dialogue: LINES.win,
    shipTurned: true,
  },
};
