// Wren & the Lantern of Lowtide — every tuning number, colour and line in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size. The painted scene lives between the top bar (44px)
// and the dialogue bar (600px); the inventory strip is the bottom 60px.
export const FIELD = { width: 1280, height: 720, groundY: 592, horizonY: 400, seaTop: 400, seaBottom: 520 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds on the storm clock: the ship Meridian founders when it runs out. */
export const STORM_SECONDS = 480;

export const WREN = { speed: 150, startX: 700, height: 74 };

/** Where Wren stands to use each hotspot. */
export const STAND = { boat: 600, oil: 480, door: 828, lamp: 828, pool: 380 };

/** Hotspots: id, centre, radius, label, and the chip's anchor (label above the ring). */
export const HOTSPOTS = [
  { id: 'boat', x: 655, y: 548, r: 52, label: 'Old rowboat' },
  { id: 'oil', x: 470, y: 522, r: 38, label: 'Oil can' },
  { id: 'door', x: 905, y: 566, r: 52, label: 'Lighthouse door' },
  { id: 'lamp', x: 905, y: 128, r: 52, label: 'The lamp' },
  { id: 'pool', x: 300, y: 566, r: 40, label: 'Tide pool' },
];

/** Inventory items, in strip order. */
export const ITEMS = [
  { id: 'key', name: 'Brass key' },
  { id: 'oil', name: 'Oil can' },
];

export const DIALOGUE = {
  start: 'Wren: The lamp’s gone dark — and the Meridian’s due before the storm.',
  boat: 'Wren: Under the thwart — the spare key! The keeper always hid it here.',
  boatDone: 'Wren: Nothing left but old rope and rainwater.',
  oil: 'Wren: A full can of lamp oil. Heavy — and exactly what I need.',
  doorLocked: 'Wren: Locked tight. The keeper’s key must be somewhere near.',
  doorOpen: 'Wren: The key turns. Cold salt air breathes out of the dark stair.',
  doorOpenAgain: 'Wren: The stair waits. The lamp room is up there, dark.',
  lampHigh: 'Wren: Too high to reach from here — the door first.',
  lampDry: 'Wren: The lamp is dry as bone. It needs oil before it will burn.',
  lampLit: 'Wren: Burn, little sun — burn!',
  play: 'Wren: Key in hand, oil in hand — the lighthouse door next.',
  pool: 'Wren: Starfish, whelks, and one very smug crab.',
  won: 'Wren: The light sweeps the bay. The Meridian turns — safe.',
  wrongUse: 'Wren: That won’t help here.',
  hintBoat: 'Wren: Something by the water catches the light…',
  hintOil: 'Wren: The lamp needs oil — and I saw a can down by the jetty.',
  hintDoor: 'Wren: The door is open. Up the stair, to the lamp.',
  hintLamp: 'Wren: The lamp is lit. Look at her go.',
};

export const PALETTE = {
  skyTop: '#1d2440',
  skyMid: '#4a3a5e',
  skyLow: '#c96f3f',
  sun: '#ffb347',
  sunCore: '#ffe9a8',
  cloud: '#e8c9a8',
  seaFar: '#3d4a6b',
  seaNear: '#232c47',
  wave: '#8fa3c8',
  foam: '#d9e4f2',
  cliffGrass: '#4d6b3a',
  cliffGrassDry: '#7d8a4a',
  cliffRock: '#4a3b33',
  cliffRockDark: '#332720',
  sand: '#8a7a5c',
  path: '#a8895f',
  cottageWall: '#e6d3a8',
  cottageRoof: '#8a4a38',
  cottageWindow: '#ffd27a',
  towerWhite: '#f2e8d5',
  towerRed: '#b34a3c',
  towerDark: '#5c3a34',
  lampGlass: '#ffe9a8',
  lampDark: '#2c3242',
  wood: '#6b4a2f',
  woodLight: '#8a6a42',
  boatHull: '#7a4a3a',
  boatTrim: '#e8d3a8',
  wrenCloak: '#2e5f6b',
  wrenCloakDark: '#1e4250',
  wrenHair: '#a34d2e',
  wrenSkin: '#e8b98d',
  wrenScarf: '#c65a3a',
  gold: '#f2c94c',
  goldDim: '#a8842e',
  panel: 'rgba(16, 20, 34, 0.88)',
  panelEdge: '#f2c94c',
  text: '#f4ead2',
  muted: '#b9ac8d',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) lighting is kept between visits (this browser only). */
export const BEST_KEY = 'lantern-of-lowtide.best-seconds';
