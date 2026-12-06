// render.js — the whole painted scene: dusk sky, low sun, the sea and the
// Meridian, the cottage, the jetty, the striped lighthouse, Wren, the
// rain, the hotspot rings, the HUD and the title / pause / win / lose
// screens. Everything is drawn in code; there are no image files.
// One clear job: take the world, paint it.

import {
  BOTTOM_BAR_Y,
  CANVAS_H,
  CANVAS_W,
  COLORS,
  HOTSPOTS,
  INVENTORY,
  LINES,
  SCENE_BOTTOM,
  SHIP,
  TOP_BAR_H,
  WREN,
} from './config.js';
import { mulberry32, range } from './random.js';
import { clockText, rainLevel, rank } from './world.js';

// --- ambient scenery, seeded once per world ------------------------------

function ensureAmbient(world) {
  const a = world.ambient;
  if (a.clouds.length > 0) return;
  const rng = mulberry32(world.seed * 7919 + 13);
  for (let i = 0; i < 6; i++) {
    a.clouds.push({ x: range(rng, 0, CANVAS_W), y: range(rng, 60, 240), s: range(rng, 0.7, 1.6), v: range(rng, 3, 8) });
  }
  for (let i = 0; i < 4; i++) {
    a.gulls.push({ x: range(rng, 0, CANVAS_W), y: range(rng, 90, 200), v: range(rng, 14, 26), ph: range(rng, 0, 6) });
  }
  for (let i = 0; i < 26; i++) {
    a.waves.push({ x: range(rng, 0, CANVAS_W), y: range(rng, 410, 530), len: range(rng, 18, 60), ph: range(rng, 0, 6) });
  }
  for (let i = 0; i < 90; i++) {
    a.rain.push({ x: range(rng, 0, CANVAS_W), y: range(rng, 0, SCENE_BOTTOM), v: range(rng, 420, 700), len: range(rng, 9, 18) });
  }
}

// --- small drawing helpers ------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, maxW) {
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// --- the sky, sea and shore ------------------------------------------------

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, TOP_BAR_H, 0, 400);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, TOP_BAR_H, CANVAS_W, 400 - TOP_BAR_H);
  // Low sun, half-sunk toward the horizon glow.
  const sunX = 230;
  const sunY = 330;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,217,138,0.85)');
  glow.addColorStop(1, 'rgba(255,157,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = COLORS.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.sunRim;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 46, 0, Math.PI, false);
  ctx.fill();
  // Drifting clouds.
  const t = world.ambient.t;
  ctx.fillStyle = 'rgba(242,234,216,0.16)';
  for (const c of world.ambient.clouds) {
    const cx = ((c.x + t * c.v) % (CANVAS_W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 70 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40 * c.s, c.y + 6, 48 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gulls, wings beating.
  ctx.strokeStyle = 'rgba(30,24,48,0.85)';
  ctx.lineWidth = 2;
  for (const gull of world.ambient.gulls) {
    const gx = ((gull.x + t * gull.v) % (CANVAS_W + 120)) - 60;
    const flap = Math.sin(t * 6 + gull.ph) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gull.y + flap);
    ctx.quadraticCurveTo(gx - 3, gull.y - 4, gx, gull.y);
    ctx.quadraticCurveTo(gx + 3, gull.y - 4, gx + 10, gull.y + flap);
    ctx.stroke();
  }
}

function drawSea(ctx, world) {
  const g = ctx.createLinearGradient(0, 400, 0, 545);
  g.addColorStop(0, COLORS.seaShallow);
  g.addColorStop(1, COLORS.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, CANVAS_W, 145);
  // Sun glitter on the water.
  const t = world.ambient.t;
  ctx.fillStyle = 'rgba(242,166,94,0.5)';
  for (let i = 0; i < 12; i++) {
    const w = 26 + ((i * 37) % 50);
    const x = 190 + ((i * 53) % 130) - 65 + Math.sin(t * 1.4 + i) * 6;
    const y = 408 + i * 9;
    ctx.fillRect(x, y, w, 2.5);
  }
  // Restless wave strokes.
  ctx.strokeStyle = 'rgba(242,234,216,0.28)';
  ctx.lineWidth = 2;
  for (const wv of world.ambient.waves) {
    const off = Math.sin(t * 2 + wv.ph) * 4;
    ctx.beginPath();
    ctx.moveTo(wv.x, wv.y + off);
    ctx.lineTo(wv.x + wv.len, wv.y + off);
    ctx.stroke();
  }
  // The rocks the Meridian is drifting toward.
  ctx.fillStyle = '#3a3348';
  ctx.beginPath();
  ctx.moveTo(985, 492);
  ctx.lineTo(1010, 452);
  ctx.lineTo(1035, 492);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1030, 494);
  ctx.lineTo(1062, 462);
  ctx.lineTo(1085, 494);
  ctx.closePath();
  ctx.fill();
  // White water breaking on them.
  ctx.fillStyle = 'rgba(242,234,216,0.5)';
  ctx.beginPath();
  ctx.ellipse(1035, 492, 52, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawShip(ctx, world) {
  const x = world.shipX;
  const y = SHIP.startY;
  const turned = world.shipTurned;
  ctx.save();
  ctx.translate(x, y);
  if (turned) ctx.scale(-1, 1);
  const bob = Math.sin(world.ambient.t * 1.6) * 2;
  ctx.translate(0, bob);
  // Hull.
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(40, 16);
  ctx.lineTo(-40, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.boatTrim;
  ctx.fillRect(-52, -2, 104, 3);
  // Masts and sails.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-18, -52);
  ctx.moveTo(20, 0);
  ctx.lineTo(20, -44);
  ctx.stroke();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(-18, -50);
  ctx.lineTo(6, -50);
  ctx.lineTo(-18, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -42);
  ctx.lineTo(44, -42);
  ctx.lineTo(20, -6);
  ctx.closePath();
  ctx.fill();
  // Flag.
  ctx.fillStyle = COLORS.wrenScarf;
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.lineTo(2, -48);
  ctx.lineTo(-18, -44);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Wake.
  ctx.strokeStyle = 'rgba(242,234,216,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 18);
  ctx.lineTo(x - 84, y + 22);
  ctx.moveTo(x - 52, y + 20);
  ctx.lineTo(x - 70, y + 26);
  ctx.stroke();
}

function drawShore(ctx, world) {
  // Sand and the worn path Wren walks.
  ctx.fillStyle = COLORS.sand;
  ctx.fillRect(0, 520, CANVAS_W, SCENE_BOTTOM - 520);
  ctx.fillStyle = COLORS.path;
  ctx.beginPath();
  ctx.moveTo(0, 590);
  ctx.quadraticCurveTo(400, 575, 700, 600);
  ctx.quadraticCurveTo(1000, 620, CANVAS_W, 600);
  ctx.lineTo(CANVAS_W, 645);
  ctx.quadraticCurveTo(700, 640, 350, 640);
  ctx.quadraticCurveTo(150, 640, 0, 632);
  ctx.closePath();
  ctx.fill();
  // Grass tufts at the top of the beach.
  ctx.strokeStyle = COLORS.grass;
  ctx.lineWidth = 2;
  for (let x = 30; x < CANVAS_W; x += 90) {
    const sway = Math.sin(world.ambient.t * 1.2 + x) * 2;
    ctx.beginPath();
    ctx.moveTo(x, 528);
    ctx.lineTo(x - 4 + sway, 516);
    ctx.moveTo(x + 6, 528);
    ctx.lineTo(x + 10 + sway, 514);
    ctx.stroke();
  }
}

// --- cottage, jetty, boat, tide pool ---------------------------------------

function drawCottage(ctx, world) {
  const t = world.ambient.t;
  // Walls and roof.
  ctx.fillStyle = COLORS.cottageWall;
  ctx.fillRect(70, 470, 190, 90);
  ctx.fillStyle = COLORS.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(58, 472);
  ctx.lineTo(165, 412);
  ctx.lineTo(272, 472);
  ctx.closePath();
  ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#6e4a3a';
  ctx.fillRect(214, 420, 20, 52);
  ctx.fillStyle = 'rgba(242,234,216,0.55)';
  for (let i = 0; i < 4; i++) {
    const age = ((t * 0.35 + i * 0.25) % 1);
    const sx = 224 + age * 26 + Math.sin(age * 9) * 6;
    const sy = 414 - age * 46;
    ctx.beginPath();
    ctx.arc(sx, sy, 5 + age * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lit window and door.
  ctx.fillStyle = COLORS.cottageGlow;
  ctx.fillRect(100, 500, 34, 34);
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 2;
  ctx.strokeRect(100, 500, 34, 34);
  ctx.beginPath();
  ctx.moveTo(117, 500);
  ctx.lineTo(117, 534);
  ctx.moveTo(100, 517);
  ctx.lineTo(134, 517);
  ctx.stroke();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(196, 498, 30, 62);
  ctx.fillStyle = COLORS.accent;
  ctx.beginPath();
  ctx.arc(220, 530, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Washing line to a pole, two cloths flapping.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(262, 478);
  ctx.lineTo(330, 470);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 470);
  ctx.lineTo(330, 560);
  ctx.stroke();
  const flap = Math.sin(t * 3) * 3;
  ctx.fillStyle = '#dfe8f2';
  ctx.fillRect(276, 478, 16, 20 + flap);
  ctx.fillStyle = COLORS.wrenScarf;
  ctx.fillRect(300, 476, 14, 18 - flap);
}

function drawJetty(ctx) {
  // Planks running from the shore out to the boat.
  ctx.fillStyle = COLORS.jettyWood;
  ctx.save();
  ctx.translate(392, 556);
  ctx.rotate(-0.16);
  for (let i = 0; i < 13; i++) {
    const x = i * 20;
    ctx.fillStyle = i % 2 ? COLORS.jettyWood : COLORS.jettyWoodDark;
    ctx.fillRect(x, -8, 18, 26);
  }
  ctx.restore();
  // Posts.
  ctx.fillStyle = COLORS.jettyWoodDark;
  ctx.fillRect(410, 528, 8, 34);
  ctx.fillRect(560, 506, 8, 34);
  ctx.fillRect(626, 494, 8, 34);
}

function drawOilCan(ctx, x, y, small = false) {
  const s = small ? 0.55 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#8a8f96';
  rr(ctx, -14, -16, 28, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#6e7278';
  ctx.fillRect(-14, -16, 28, 6);
  // Spout and handle.
  ctx.strokeStyle = '#6e7278';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.lineTo(24, -20);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-2, -18, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = COLORS.accent;
  ctx.fillRect(-8, -6, 16, 8);
  ctx.restore();
}

function drawRowboat(ctx, world) {
  const bob = Math.sin(world.ambient.t * 1.8) * 2;
  ctx.save();
  ctx.translate(655, 548 + bob);
  ctx.rotate(0.04);
  // Hull.
  ctx.fillStyle = COLORS.boatHull;
  ctx.beginPath();
  ctx.moveTo(-46, -6);
  ctx.quadraticCurveTo(0, 16, 46, -6);
  ctx.lineTo(38, 6);
  ctx.quadraticCurveTo(0, 22, -38, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.boatTrim;
  ctx.fillRect(-46, -8, 92, 4);
  // Seats and an oar.
  ctx.fillStyle = COLORS.jettyWoodDark;
  ctx.fillRect(-24, -4, 12, 4);
  ctx.fillRect(12, -4, 12, 4);
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(-34, -26);
  ctx.stroke();
  ctx.restore();
  // Ripple under her.
  ctx.strokeStyle = 'rgba(242,234,216,0.3)';
  ctx.beginPath();
  ctx.ellipse(655, 566, 52, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawTidePool(ctx, world) {
  const t = world.ambient.t;
  ctx.fillStyle = '#4a4a58';
  ctx.beginPath();
  ctx.ellipse(300, 615, 78, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a9a';
  ctx.beginPath();
  ctx.ellipse(300, 613, 66, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // Starfish and whelks in the pool.
  ctx.fillStyle = '#e07a4a';
  drawStar(ctx, 272, 612, 7);
  ctx.fillStyle = '#d9c9a8';
  ctx.beginPath();
  ctx.arc(322, 614, 5, 0, Math.PI * 2);
  ctx.arc(336, 610, 4, 0, Math.PI * 2);
  ctx.fill();
  // The smug crab, claw waving.
  const wave = Math.sin(t * 2.4) * 0.5;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(300, 606, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(294, 602);
  ctx.lineTo(286, 594 + wave * 4);
  ctx.moveTo(306, 602);
  ctx.lineTo(314, 594 - wave * 4);
  ctx.stroke();
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const a2 = a + Math.PI / 5;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45);
  }
  ctx.closePath();
  ctx.fill();
}

// --- the lighthouse ----------------------------------------------------------

function drawLighthouse(ctx, world) {
  const t = world.ambient.t;
  // Tower: striped bands, wider at the foot.
  const bands = [
    { y: 160, h: 62, c: COLORS.towerWhite },
    { y: 222, h: 62, c: COLORS.towerRed },
    { y: 284, h: 62, c: COLORS.towerWhite },
    { y: 346, h: 62, c: COLORS.towerRed },
    { y: 408, h: 62, c: COLORS.towerWhite },
    { y: 470, h: 62, c: COLORS.towerRed },
    { y: 532, h: 68, c: COLORS.towerWhite },
  ];
  for (const b of bands) {
    const w = 62 + (b.y - 160) * 0.09;
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.moveTo(909 - w / 2, b.y);
    ctx.lineTo(909 + w / 2, b.y);
    ctx.lineTo(909 + w / 2 + 4, b.y + b.h);
    ctx.lineTo(909 - w / 2 - 4, b.y + b.h);
    ctx.closePath();
    ctx.fill();
  }
  // Gallery rail and lamp room.
  ctx.fillStyle = COLORS.towerRoof;
  ctx.fillRect(868, 152, 82, 10);
  ctx.fillStyle = world.lampLit ? COLORS.lampGlass : '#3a3a4a';
  ctx.fillRect(880, 104, 58, 48);
  ctx.strokeStyle = COLORS.towerRoof;
  ctx.lineWidth = 3;
  ctx.strokeRect(880, 104, 58, 48);
  ctx.beginPath();
  ctx.moveTo(880, 104);
  ctx.lineTo(880, 152);
  ctx.moveTo(909, 104);
  ctx.lineTo(909, 152);
  ctx.moveTo(938, 104);
  ctx.lineTo(938, 152);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = COLORS.towerRoof;
  ctx.beginPath();
  ctx.moveTo(872, 104);
  ctx.lineTo(909, 78);
  ctx.lineTo(946, 104);
  ctx.closePath();
  ctx.fill();
  // The door at the foot.
  ctx.fillStyle = world.doorOpen ? '#1c1626' : '#5a3a22';
  ctx.beginPath();
  ctx.moveTo(888, 600);
  ctx.lineTo(888, 540);
  ctx.quadraticCurveTo(909, 518, 930, 540);
  ctx.lineTo(930, 600);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!world.doorOpen) {
    ctx.fillStyle = COLORS.accent;
    ctx.beginPath();
    ctx.arc(922, 566, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A warm stair glow spills from the open door.
    const g = ctx.createRadialGradient(909, 580, 4, 909, 580, 60);
    g.addColorStop(0, 'rgba(255,217,138,0.5)');
    g.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = g;
    ctx.fillRect(849, 520, 120, 90);
  }
  // The beam, once the lamp is lit: it sweeps the sea.
  if (world.lampLit) {
    const ang = -0.5 + Math.sin(t * 0.7) * 0.55;
    ctx.save();
    ctx.translate(909, 128);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Lamp glow.
    const glow = ctx.createRadialGradient(909, 128, 4, 909, 128, 90);
    glow.addColorStop(0, 'rgba(255,233,168,0.9)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(909, 128, 90, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Wren --------------------------------------------------------------------

function drawWren(ctx, world) {
  const w = world.wren;
  let x = w.x;
  let y = w.y;
  let alpha = 1;
  // While she climbs, she first hurries to the door, then rises straight
  // up the tower's face and fades into the lamp room — never through the sky.
  if (world.climbing > 0) {
    const c = world.climbing;
    if (c < 0.25) {
      const k = c / 0.25;
      x = w.x + (909 - w.x) * k;
      y = w.y + (566 - w.y) * k;
    } else {
      const k = (c - 0.25) / 0.75;
      x = 891;
      y = 566 - k * (566 - 170);
    }
    alpha = 1 - Math.max(0, c - 0.7) / 0.3;
  }
  const bob = Math.sin(w.bob) * 2;
  const walking = Math.abs(w.targetX - w.x) > 3 || Math.abs(w.targetY - w.y) > 3;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + (walking ? bob * 0.4 : 0));
  ctx.scale(w.facing, 1);
  const h = WREN.height;
  const top = -h;  // Cloak.
  ctx.fillStyle = COLORS.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(-9, top + 22);
  ctx.quadraticCurveTo(-16, top + 52, -13, 0);
  ctx.lineTo(13, 0);
  ctx.quadraticCurveTo(16, top + 52, 9, top + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.wrenCloakDark;
  ctx.fillRect(-13, -4, 26, 4);
  // Belt and satchel.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(-10, top + 40, 20, 3);
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(8, top + 38, 9, 11);
  // Head, hair bun and face.
  ctx.fillStyle = COLORS.wrenSkin;
  ctx.beginPath();
  ctx.arc(0, top + 12, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.wrenHair;
  ctx.beginPath();
  ctx.arc(0, top + 8, 10, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-8, top + 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // The red scarf, fluttering behind her.
  const flutter = Math.sin(world.ambient.t * 5 + w.bob) * 4;
  ctx.strokeStyle = COLORS.wrenScarf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, top + 20);
  ctx.quadraticCurveTo(-20, top + 18 + flutter, -30, top + 24 + flutter * 1.6);
  ctx.stroke();
  ctx.fillStyle = COLORS.wrenScarf;
  ctx.fillRect(-11, top + 17, 12, 5);
  // Boots.
  ctx.fillStyle = '#3a2a1a';
  const step = walking ? Math.sin(w.bob) * 4 : 0;
  ctx.fillRect(-8 + step, -5, 6, 5);
  ctx.fillRect(2 - step, -5, 6, 5);
  ctx.restore();
}

// --- rain --------------------------------------------------------------------

function drawRain(ctx, world) {
  const level = rainLevel(world);
  if (level <= 0.01) return;
  const t = world.ambient.t;
  ctx.strokeStyle = `rgba(200,210,235,${0.12 + level * 0.3})`;
  ctx.lineWidth = 1;
  const count = Math.floor(world.ambient.rain.length * level);
  for (let i = 0; i < count; i++) {
    const drop = world.ambient.rain[i];
    const y = ((drop.y + t * drop.v) % (SCENE_BOTTOM - TOP_BAR_H)) + TOP_BAR_H;
    ctx.beginPath();
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 3, y + drop.len);
    ctx.stroke();
  }
}

// --- hotspots ------------------------------------------------------------------

function drawHotspots(ctx, world, focusedId) {
  const t = world.ambient.t;
  for (const h of HOTSPOTS) {
    const taken =
      (h.id === 'boat' && world.keyTaken) || (h.id === 'oil' && world.oilTaken);
    const pulse = 3 + Math.sin(t * 3 + h.x) * 2;
    const active = !taken && world.screen === 'play';
    ctx.save();
    ctx.globalAlpha = taken ? 0.3 : 1;
    ctx.strokeStyle = active ? COLORS.ring : COLORS.ringDim;
    ctx.lineWidth = focusedId === h.id ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + (active ? pulse : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = active ? COLORS.ring : COLORS.ringDim;
    ctx.fill();
    // Label chip above the ring.
    ctx.font = '600 13px system-ui, sans-serif';
    const w = ctx.measureText(h.label).width + 18;
    ctx.fillStyle = 'rgba(20,16,38,0.85)';
    rr(ctx, h.x - w / 2, h.y - h.r - 30, w, 22, 11);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, h.x, h.y - h.r - 19);
    ctx.restore();
  }
}

// --- HUD: top bar, inventory, dialogue -----------------------------------------

function drawTopBar(ctx, world) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, CANVAS_W, TOP_BAR_H);
  text(ctx, 'Wren & the Lantern of Lowtide', 16, 21, '700 17px Georgia, serif', COLORS.ink);
  text(
    ctx,
    'Light the lamp before the storm — find the key, fetch the oil, open the door',
    CANVAS_W / 2,
    21,
    '13px system-ui, sans-serif',
    COLORS.inkDim,
    'center',
  );
  const left = clockText(world);
  const danger = world.timeLeft < 120 && !world.lampLit;
  text(ctx, `STORM ${left}`, CANVAS_W - 16, 21, '700 17px system-ui, sans-serif', danger ? '#ff8a7a' : COLORS.accent, 'right');
}

function drawKeyIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-6, 0, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, 0);
  ctx.moveTo(11, 0);
  ctx.lineTo(11, 6);
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 6);
  ctx.stroke();
  ctx.restore();
}

function drawBottomBar(ctx, world) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, BOTTOM_BAR_Y, CANVAS_W, CANVAS_H - BOTTOM_BAR_Y);
  // Inventory slots.
  text(ctx, 'PACK', 16, BOTTOM_BAR_Y + 14, '700 11px system-ui, sans-serif', COLORS.inkDim);
  for (const slot of INVENTORY) {
    const carried = world.inventory.includes(slot.id);
    const selected = world.selected === slot.id;
    ctx.fillStyle = selected ? 'rgba(255,217,138,0.25)' : 'rgba(242,234,216,0.08)';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? COLORS.accent : 'rgba(242,234,216,0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (carried) {
      if (slot.id === 'key') drawKeyIcon(ctx, slot.x + 40, slot.y + 24);
      else drawOilCan(ctx, slot.x + 40, slot.y + 26, true);
    } else {
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillStyle = COLORS.inkDim;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(slot.id === 'key' ? 'key · 1' : 'oil · 2', slot.x + 40, slot.y + 24);
    }
  }
  // Dialogue bar with Wren's portrait.
  const dx = 300;
  ctx.fillStyle = 'rgba(242,234,216,0.08)';
  rr(ctx, dx, BOTTOM_BAR_Y + 8, CANVAS_W - dx - 12, 48, 8);
  ctx.fill();
  // Portrait: a small round Wren face.
  ctx.save();
  ctx.beginPath();
  ctx.arc(dx + 28, BOTTOM_BAR_Y + 32, 18, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = COLORS.wrenCloak;
  ctx.fillRect(dx + 10, BOTTOM_BAR_Y + 14, 36, 36);
  ctx.fillStyle = COLORS.wrenSkin;
  ctx.beginPath();
  ctx.arc(dx + 28, BOTTOM_BAR_Y + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.wrenHair;
  ctx.beginPath();
  ctx.arc(dx + 28, BOTTOM_BAR_Y + 26, 10, Math.PI, 0);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(dx + 28, BOTTOM_BAR_Y + 32, 18, 0, Math.PI * 2);
  ctx.stroke();
  // The dialogue line, wrapped to two lines.
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = COLORS.ink;
  const lines = wrapText(ctx, `“${world.dialogue}”`, CANVAS_W - dx - 90);
  lines.forEach((line, i) => {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(line, dx + 56, BOTTOM_BAR_Y + 24 + i * 18);
  });
}

// --- screens -------------------------------------------------------------------

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(12,9,26,${alpha})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panelSolid;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
}

function drawTitle(ctx, world) {
  dim(ctx, 0.45);
  panel(ctx, 340, 150, 600, 380);
  text(ctx, 'WREN & THE', 640, 205, '700 30px Georgia, serif', COLORS.accent, 'center');
  text(ctx, 'Lantern of Lowtide', 640, 250, 'italic 700 44px Georgia, serif', COLORS.ink, 'center');
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(460, 285);
  ctx.lineTo(820, 285);
  ctx.stroke();
  text(ctx, 'The lamp is dark. The Meridian is coming in too close.', 640, 320, '16px Georgia, serif', COLORS.ink, 'center');
  text(ctx, 'Find the brass key. Fetch the oil. Light the lamp', 640, 348, '16px Georgia, serif', COLORS.ink, 'center');
  text(ctx, 'before the 8:00 storm clock runs out.', 640, 376, '16px Georgia, serif', COLORS.ink, 'center');
  const pulse = 0.7 + Math.sin(world.ambient.t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '— Click to begin —', 640, 440, '700 20px Georgia, serif', COLORS.accent, 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse to walk & use · Tab + Enter for hotspots · 1/2 pack · P pause · R restart · M mute', 640, 492, '12px system-ui, sans-serif', COLORS.inkDim, 'center');
}

function drawPaused(ctx) {
  dim(ctx, 0.55);
  panel(ctx, 440, 280, 400, 160);
  text(ctx, 'PAUSED', 640, 330, '700 34px Georgia, serif', COLORS.ink, 'center');
  text(ctx, 'P to resume · R to restart', 640, 382, '15px system-ui, sans-serif', COLORS.inkDim, 'center');
}

function drawWon(ctx, world) {
  dim(ctx, 0.35);
  panel(ctx, 380, 170, 520, 360);
  text(ctx, 'THE LIGHT IS LIT', 640, 225, '700 36px Georgia, serif', COLORS.accent, 'center');
  text(ctx, 'The beam sweeps the bay. The Meridian turns for open water,', 640, 275, '16px Georgia, serif', COLORS.ink, 'center');
  text(ctx, 'and Lowtide keeps its light — and its keeper.', 640, 303, '16px Georgia, serif', COLORS.ink, 'center');
  const secs = Math.round(world.elapsed);
  text(ctx, `${secs}s  ·  ${world.clicks} clicks`, 640, 360, '700 20px Georgia, serif', COLORS.ink, 'center');
  text(ctx, `Rank: ${rank(world)}`, 640, 400, '700 20px Georgia, serif', COLORS.accent, 'center');
  text(ctx, 'Press R to play again', 640, 468, '14px system-ui, sans-serif', COLORS.inkDim, 'center');
}

function drawLost(ctx) {
  dim(ctx, 0.6);
  panel(ctx, 380, 220, 520, 280);
  text(ctx, 'THE STORM TOOK', 640, 280, '700 32px Georgia, serif', '#ff8a7a', 'center');
  text(ctx, 'THE MERIDIAN', 640, 322, '700 32px Georgia, serif', '#ff8a7a', 'center');
  text(ctx, 'The light came too late. The lamp still waits.', 640, 378, '16px Georgia, serif', COLORS.ink, 'center');
  text(ctx, 'Press R to try again', 640, 440, '14px system-ui, sans-serif', COLORS.inkDim, 'center');
}

// --- the frame -------------------------------------------------------------------

export function draw(ctx, world, ui = {}) {
  ensureAmbient(world);
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, world);
  drawSea(ctx, world);
  drawShip(ctx, world);
  drawShore(ctx, world);
  drawCottage(ctx, world);
  drawJetty(ctx);
  drawRowboat(ctx, world);
  if (!world.oilTaken) drawOilCan(ctx, 470, 522);
  drawTidePool(ctx, world);
  drawLighthouse(ctx, world);
  drawWren(ctx, world);
  drawRain(ctx, world);
  if (world.screen === 'play' || world.screen === 'paused' || world.screen === 'title') {
    drawHotspots(ctx, world, ui.focusedId || null);
  }
  drawTopBar(ctx, world);
  drawBottomBar(ctx, world);
  if (world.banner && (world.screen === 'play' || world.screen === 'paused')) {
    text(ctx, world.banner, CANVAS_W / 2, 70, '700 20px Georgia, serif', COLORS.accent, 'center');
  }
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'paused') drawPaused(ctx);
  else if (world.screen === 'won') drawWon(ctx, world);
  else if (world.screen === 'lost') drawLost(ctx);
}
