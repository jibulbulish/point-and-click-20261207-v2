// The painter: one rich dusk scene — sky, sea, cliffs, cottage, jetty, lighthouse — plus
// Wren, the hotspots, the dialogue line and the inventory strip. Everything is drawn in
// code (no images, no network); the same draw runs in the browser and in the screenshots.
import { FIELD, FONT, HOTSPOTS, ITEMS, PALETTE, UI_FONT, WREN } from './config.js';
import { SCREEN_LOST, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  function text(str, x, y, size, font, color, align = 'left', weight = '') {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function wrapLines(str, maxWidth, size, font) {
    ctx.font = `${size}px ${font}`;
    const words = str.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines.slice(0, 2);
  }

  // ---- scene pieces ----

  function drawSky(s, t) {
    const g = ctx.createLinearGradient(0, 44, 0, 400);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 44, 1280, 356);
    // Low sun, half-sunk in haze.
    const sg = ctx.createRadialGradient(170, 150, 8, 170, 150, 130);
    sg.addColorStop(0, PALETTE.sunCore);
    sg.addColorStop(0.35, PALETTE.sun);
    sg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(30, 10, 280, 280);
    ctx.fillStyle = PALETTE.sunCore;
    ellipse(170, 150, 34, 34);
    ctx.fill();
    // Drifting clouds, warm underneath.
    for (const c of s.clouds) {
      const cx = c.x;
      const cy = c.y;
      ctx.fillStyle = 'rgba(232,201,168,0.75)';
      ellipse(cx, cy, 70 * c.s, 16 * c.s);
      ctx.fill();
      ellipse(cx + 44 * c.s, cy + 6, 52 * c.s, 13 * c.s);
      ctx.fill();
      ellipse(cx - 48 * c.s, cy + 7, 46 * c.s, 12 * c.s);
      ctx.fill();
      ctx.fillStyle = 'rgba(120,90,110,0.5)';
      ellipse(cx, cy + 10 * c.s, 66 * c.s, 9 * c.s);
      ctx.fill();
    }
    // Gulls.
    ctx.strokeStyle = 'rgba(20,24,40,0.85)';
    ctx.lineWidth = 2.5;
    for (const gu of s.gulls) {
      const flap = Math.sin(t * 6 + gu.ph) * 5;
      ctx.beginPath();
      ctx.moveTo(gu.x - 12, gu.y + flap);
      ctx.quadraticCurveTo(gu.x - 4, gu.y - 6, gu.x, gu.y);
      ctx.quadraticCurveTo(gu.x + 4, gu.y - 6, gu.x + 12, gu.y + flap);
      ctx.stroke();
    }
    // Distant headland.
    ctx.fillStyle = '#2c3350';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.lineTo(0, 372);
    ctx.quadraticCurveTo(120, 348, 260, 372);
    ctx.quadraticCurveTo(360, 388, 470, 378);
    ctx.lineTo(520, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#232a44';
    ctx.beginPath();
    ctx.moveTo(1280, 400);
    ctx.lineTo(1280, 368);
    ctx.quadraticCurveTo(1180, 352, 1100, 378);
    ctx.lineTo(1060, 400);
    ctx.closePath();
    ctx.fill();
  }

  function drawSea(s, t) {
    const g = ctx.createLinearGradient(0, 400, 0, 520);
    g.addColorStop(0, PALETTE.seaFar);
    g.addColorStop(1, PALETTE.seaNear);
    ctx.fillStyle = g;
    ctx.fillRect(0, 400, 1280, 120);
    // Sun road on the water.
    const rg = ctx.createLinearGradient(0, 400, 0, 520);
    rg.addColorStop(0, 'rgba(255,179,71,0.35)');
    rg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(120, 400);
    ctx.lineTo(220, 400);
    ctx.lineTo(300, 520);
    ctx.lineTo(40, 520);
    ctx.closePath();
    ctx.fill();
    // Lamp light on the water once lit.
    if (s.lampLit) {
      const lg = ctx.createLinearGradient(0, 400, 0, 520);
      lg.addColorStop(0, 'rgba(255,233,168,0.30)');
      lg.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(860, 400);
      ctx.lineTo(950, 400);
      ctx.lineTo(1020, 520);
      ctx.lineTo(790, 520);
      ctx.closePath();
      ctx.fill();
    }
    // Wave strokes and foam flecks.
    ctx.strokeStyle = PALETTE.wave;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 7; i += 1) {
      const y = 414 + i * 15;
      ctx.beginPath();
      for (let x = 0; x <= 1280; x += 32) {
        const yy = y + Math.sin(x * 0.02 + t * 1.4 + i * 1.7) * 3;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.foam;
    for (const f of s.foam) {
      const sway = Math.sin(t * 1.1 + f.ph) * 6;
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.9 + f.ph);
      ctx.fillRect(f.x + sway, f.y, f.l, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawShip(s) {
    const x = s.ship.x;
    const y = s.ship.y;
    ctx.save();
    ctx.translate(x, y);
    if (s.lampLit) ctx.scale(-1, 1); // She turns away from the rocks.
    ctx.fillStyle = '#1c2233';
    ctx.beginPath();
    ctx.moveTo(-34, 0);
    ctx.lineTo(34, 0);
    ctx.lineTo(26, 12);
    ctx.lineTo(-26, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-2, -34, 3, 34);
    ctx.beginPath();
    ctx.moveTo(1, -34);
    ctx.lineTo(24, -6);
    ctx.lineTo(1, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(-14, 2, 4, 4);
    ctx.fillRect(6, 2, 4, 4);
    ctx.restore();
  }

  function drawRocks() {
    ctx.fillStyle = '#241d1a';
    ctx.beginPath();
    ctx.moveTo(1120, 520);
    ctx.lineTo(1140, 448);
    ctx.lineTo(1178, 428);
    ctx.lineTo(1200, 470);
    ctx.lineTo(1230, 440);
    ctx.lineTo(1268, 470);
    ctx.lineTo(1280, 460);
    ctx.lineTo(1280, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2f28';
    ctx.beginPath();
    ctx.moveTo(1140, 448);
    ctx.lineTo(1178, 428);
    ctx.lineTo(1192, 452);
    ctx.closePath();
    ctx.fill();
  }

  function drawGround(s, t) {
    // Cliff top: grass band, then rock face to the dialogue bar.
    const g = ctx.createLinearGradient(0, 520, 0, 600);
    g.addColorStop(0, PALETTE.cliffGrass);
    g.addColorStop(0.25, PALETTE.cliffGrassDry);
    g.addColorStop(0.26, PALETTE.cliffRock);
    g.addColorStop(1, PALETTE.cliffRockDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 528);
    ctx.quadraticCurveTo(320, 512, 640, 524);
    ctx.quadraticCurveTo(980, 536, 1280, 522);
    ctx.lineTo(1280, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();
    // Sandy patches and speckles.
    ctx.fillStyle = PALETTE.sand;
    ctx.globalAlpha = 0.5;
    ellipse(300, 566, 46, 10);
    ctx.fill();
    ellipse(1010, 580, 60, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (const p of s.speckle) {
      ctx.fillRect(p.x, p.y, p.r, p.r);
    }
    // Dirt path from the cottage to the lighthouse door.
    ctx.strokeStyle = PALETTE.path;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(240, 590);
    ctx.quadraticCurveTo(480, 574, 700, 588);
    ctx.quadraticCurveTo(800, 594, 880, 590);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(240, 590);
    ctx.quadraticCurveTo(480, 574, 700, 588);
    ctx.quadraticCurveTo(800, 594, 880, 590);
    ctx.stroke();
    // Tide pools with starfish.
    for (const [px, py, pr] of [[300, 566, 26], [352, 584, 18]]) {
      ctx.fillStyle = '#2c4a63';
      ellipse(px, py, pr, pr * 0.4);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,225,245,0.5)';
      ellipse(px - 4, py - 2, pr * 0.55, pr * 0.18);
      ctx.fill();
      ctx.fillStyle = '#d97a4a';
      const sx = px + 8;
      const sy = py - 1;
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        ctx.lineTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6);
        const a2 = a + Math.PI / 5;
        ctx.lineTo(sx + Math.cos(a2) * 2.5, sy + Math.sin(a2) * 2.5);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawCottage(s, t) {
    // Chimney smoke.
    ctx.fillStyle = 'rgba(220,220,225,0.5)';
    for (let i = 0; i < 4; i += 1) {
      const ph = (t * 0.35 + i * 0.25) % 1;
      const sx = 226 + ph * 26;
      const sy = 452 - ph * 46;
      ctx.globalAlpha = 0.45 * (1 - ph);
      ellipse(sx, sy, 10 + ph * 10, 7 + ph * 6);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Walls and roof.
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(84, 500, 168, 100);
    ctx.fillStyle = PALETTE.cottageRoof;
    ctx.beginPath();
    ctx.moveTo(70, 502);
    ctx.lineTo(168, 446);
    ctx.lineTo(266, 502);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b3628';
    ctx.fillRect(218, 452, 18, 52);
    // Door and lit window.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(196, 542, 34, 58);
    ctx.fillStyle = PALETTE.goldDim;
    ctx.beginPath();
    ctx.arc(224, 572, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cottageWindow;
    rr(116, 522, 44, 40, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(138, 522);
    ctx.lineTo(138, 562);
    ctx.moveTo(116, 542);
    ctx.lineTo(160, 542);
    ctx.stroke();
    // Warm spill from the window.
    const wg = ctx.createRadialGradient(138, 542, 4, 138, 542, 60);
    wg.addColorStop(0, 'rgba(255,210,122,0.35)');
    wg.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = wg;
    ctx.fillRect(70, 480, 140, 120);
    // A line of washing, pegged and fluttering.
    ctx.strokeStyle = '#3a2f28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(256, 512);
    ctx.lineTo(330, 508);
    ctx.stroke();
    ctx.fillStyle = '#e8e2d0';
    const fl = Math.sin(t * 2.2) * 3;
    ctx.fillRect(272, 512, 16, 20 + fl);
    ctx.fillStyle = '#c65a3a';
    ctx.fillRect(298, 510, 14, 18 - fl);
  }

  function drawJetty(s, t) {
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 5;
    for (const px of [440, 500, 560, 620, 676]) {
      ctx.beginPath();
      ctx.moveTo(px, 524);
      ctx.lineTo(px, 552);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.woodLight;
    for (let i = 0; i < 9; i += 1) {
      const x = 420 + i * 30;
      ctx.fillRect(x, 514 + Math.sin(t * 0.8 + i) * 0.6, 28, 9);
    }
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(418, 512, 276, 4);
    // Oil can on the jetty, until Wren takes it.
    if (!s.oilTaken) {
      const bob = Math.sin(t * 1.6) * 1.5;
      ctx.fillStyle = '#8a7a3a';
      rr(457, 492 + bob, 26, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#5c5224';
      ctx.fillRect(477, 496 + bob, 12, 5);
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(464, 488 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBoat(s, t) {
    const bob = Math.sin(t * 1.3) * 3;
    const x = 655;
    const y = 540 + bob;
    ctx.strokeStyle = '#4a3226';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(690, 516);
    ctx.quadraticCurveTo(676, 530, x + 18, y + 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.boatHull;
    ctx.beginPath();
    ctx.moveTo(x - 42, y);
    ctx.quadraticCurveTo(x, y + 22, x + 42, y);
    ctx.lineTo(x + 34, y - 8);
    ctx.lineTo(x - 34, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.boatTrim;
    ctx.fillRect(x - 36, y - 10, 72, 4);
    ctx.fillStyle = '#5c3a2e';
    ctx.fillRect(x - 12, y - 7, 24, 4);
    ctx.fillStyle = '#e8d3a8';
    ctx.fillRect(x - 3, y - 26, 6, 18);
  }

  function drawLighthouse(s, t) {
    const cx = 905;
    // Beam first (behind the tower, above the sea) once lit.
    if (s.lampLit) {
      const a = s.beamAngle;
      const lx = cx;
      const ly = 128;
      for (const dir of [1, -1]) {
        const ang = a + (dir > 0 ? 0 : Math.PI);
        const bx = lx + Math.cos(ang) * 640;
        const by = ly + Math.sin(ang) * 240;
        const bg = ctx.createLinearGradient(lx, ly, bx, by);
        bg.addColorStop(0, 'rgba(255,233,168,0.55)');
        bg.addColorStop(1, 'rgba(255,233,168,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(lx, ly - 8);
        ctx.lineTo(bx, by - 46);
        ctx.lineTo(bx, by + 46);
        ctx.lineTo(lx, ly + 8);
        ctx.closePath();
        ctx.fill();
      }
      const glow = ctx.createRadialGradient(cx, 128, 4, cx, 128, 120);
      glow.addColorStop(0, 'rgba(255,233,168,0.8)');
      glow.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - 120, 8, 240, 240);
    }
    // Tower: tapered, red and white bands.
    ctx.fillStyle = PALETTE.towerDark;
    ctx.beginPath();
    ctx.moveTo(868, 600);
    ctx.lineTo(884, 168);
    ctx.lineTo(926, 168);
    ctx.lineTo(942, 600);
    ctx.closePath();
    ctx.fill();
    const bands = [
      [560, 600, PALETTE.towerWhite],
      [468, 560, PALETTE.towerRed],
      [376, 468, PALETTE.towerWhite],
      [284, 376, PALETTE.towerRed],
      [192, 284, PALETTE.towerWhite],
      [168, 192, PALETTE.towerRed],
    ];
    for (const [y0, y1, col] of bands) {
      const w0 = 868 + ((600 - y0) / 432) * 16;
      const w1 = 868 + ((600 - y1) / 432) * 16;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(w0, y0);
      ctx.lineTo(942 - (w0 - 868), y0);
      ctx.lineTo(942 - (w1 - 868), y1);
      ctx.lineTo(w1, y1);
      ctx.closePath();
      ctx.fill();
    }
    // Shading on the tower's right edge.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.moveTo(922, 168);
    ctx.lineTo(926, 168);
    ctx.lineTo(942, 600);
    ctx.lineTo(930, 600);
    ctx.closePath();
    ctx.fill();
    // Door: shut, or open onto the dark stair.
    if (s.doorOpen) {
      ctx.fillStyle = '#14100c';
      rr(886, 540, 38, 60, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,210,122,0.25)';
      ctx.beginPath();
      ctx.moveTo(886, 600);
      ctx.lineTo(924, 600);
      ctx.lineTo(936, 600);
      ctx.lineTo(876, 600);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#3a2a20';
      rr(886, 540, 38, 60, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.goldDim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(914, 572, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(905, 544);
      ctx.lineTo(905, 596);
      ctx.stroke();
    }
    // Gallery and lamp room.
    ctx.fillStyle = PALETTE.towerDark;
    ctx.fillRect(872, 160, 66, 10);
    ctx.strokeStyle = '#2c2420';
    ctx.lineWidth = 2.5;
    for (let x = 876; x <= 934; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, 160);
      ctx.lineTo(x, 148);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(872, 148);
    ctx.lineTo(938, 148);
    ctx.stroke();
    ctx.fillStyle = s.lampLit ? PALETTE.lampGlass : PALETTE.lampDark;
    rr(878, 106, 54, 44, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.towerDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(905, 106);
    ctx.lineTo(905, 150);
    ctx.moveTo(878, 128);
    ctx.lineTo(932, 128);
    ctx.stroke();
    if (s.lampLit) {
      ctx.fillStyle = '#fff6cf';
      ellipse(905, 128, 12, 16);
      ctx.fill();
    }
    // Dome and finial.
    ctx.fillStyle = PALETTE.towerRed;
    ctx.beginPath();
    ctx.moveTo(874, 108);
    ctx.quadraticCurveTo(905, 76, 936, 108);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ellipse(905, 78, 4, 7);
    ctx.fill();
  }

  function drawWren(s, t) {
    const w = s.wren;
    if (s.climbing) {
      // Wren rises up the tower and fades into the lamp room (late fade: she
      // stays solid most of the climb, then slips inside). She drifts toward
      // the tower wall as she climbs, so she reads as climbing it, not floating.
      const p = Math.min(1, s.climbT / 1.4);
      const y = 592 - p * 430;
      const x = w.x + p * 36;
      ctx.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
      drawWrenFigure(x, y, 1, t, false);
      ctx.globalAlpha = 1;
      return;
    }
    const bobY = w.walking ? Math.abs(Math.sin(w.bob)) * -3 : Math.sin(t * 1.8) * 1.2;
    drawWrenFigure(w.x, 592 + bobY, w.facing, t, w.walking);
  }

  function drawWrenFigure(x, feetY, facing, t, walking) {
    const h = WREN.height;
    // `top` is relative to the feet (the context is translated to them).
    const top = -h;
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(facing, 1);
    // Legs (walking alternates them).
    const step = walking ? Math.sin(t * 11) * 6 : 0;
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-4 + step, 0);
    ctx.moveTo(0, -26);
    ctx.lineTo(4 - step, 0);
    ctx.stroke();
    // Cloak.
    ctx.fillStyle = PALETTE.wrenCloak;
    ctx.beginPath();
    ctx.moveTo(0, top + 22);
    ctx.quadraticCurveTo(-16, top + 34, -13, -26);
    ctx.lineTo(13, -26);
    ctx.quadraticCurveTo(16, top + 34, 0, top + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wrenCloakDark;
    ctx.beginPath();
    ctx.moveTo(-13, -26);
    ctx.lineTo(-16, top + 34);
    ctx.lineTo(-6, top + 30);
    ctx.lineTo(-4, -26);
    ctx.closePath();
    ctx.fill();
    // Belt and clasp.
    ctx.fillStyle = PALETTE.goldDim;
    ctx.fillRect(-11, -30, 22, 3);
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(0, -28, 3, 0, Math.PI * 2);
    ctx.fill();
    // Head, hair, hood shadow.
    ctx.fillStyle = PALETTE.wrenSkin;
    ellipse(2, top + 12, 9, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.wrenHair;
    ctx.beginPath();
    ctx.arc(0, top + 8, 10, Math.PI * 0.9, Math.PI * 2.05);
    ctx.quadraticCurveTo(12, top + 16, 10, top + 26);
    ctx.lineTo(6, top + 14);
    ctx.closePath();
    ctx.fill();
    // Scarf, fluttering behind.
    const fl = Math.sin(t * 3.2) * 3;
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.beginPath();
    ctx.moveTo(-4, top + 24);
    ctx.quadraticCurveTo(-20, top + 22 + fl, -26, top + 30 + fl);
    ctx.lineTo(-18, top + 32 + fl);
    ctx.quadraticCurveTo(-10, top + 28, -2, top + 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHotspots(s, t) {
    for (const h of HOTSPOTS) {
      let visible = true;
      if (h.id === 'boat' && s.keyTaken) visible = false;
      if (h.id === 'oil' && s.oilTaken) visible = false;
      if (h.id === 'door' && s.doorOpen) visible = false;
      if (h.id === 'lamp' && s.lampLit) visible = false;
      if (!visible) continue;
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      const r = h.r * pulse;
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(242,201,76,0.9)';
      ctx.beginPath();
      ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
      ctx.fill();
      // Label chip.
      const labelY = h.id === 'lamp' ? h.y + h.r + 26 : h.y - h.r - 14;
      ctx.font = `700 15px ${UI_FONT}`;
      const w = ctx.measureText(h.label).width + 18;
      ctx.fillStyle = 'rgba(16,20,34,0.85)';
      rr(h.x - w / 2, labelY - 19, w, 24, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.5;
      rr(h.x - w / 2, labelY - 19, w, 24, 12);
      ctx.stroke();
      text(h.label, h.x, labelY - 2, 15, UI_FONT, PALETTE.gold, 'center', '700');
    }
  }

  function drawRain(s) {
    if (s.rain <= 0.02) return;
    ctx.strokeStyle = `rgba(200,215,240,${0.35 * s.rain})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const x = ((i * 137.5 + s.time * 60) % 1360) - 40;
      const y = ((i * 89.3 + s.time * 420) % 560) + 44;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 14);
    }
    ctx.stroke();
  }

  // ---- chrome: top bar, dialogue, inventory ----

  function clockText(seconds) {
    const m = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function drawTopBar(s) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, 1280, 44);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 44, 1280, 2);
    text('WREN & THE LANTERN OF LOWTIDE', 18, 29, 16, UI_FONT, PALETTE.text, 'left', '700');
    const urgent = s.timeLeft < 60 && !s.lampLit;
    text(`STORM ${clockText(Math.max(0, s.timeLeft))}`, 1262, 29, 16, UI_FONT, urgent ? PALETTE.danger : PALETTE.gold, 'right', '700');
    text('Light the lamp before the Meridian founders', 700, 29, 14, UI_FONT, PALETTE.muted, 'center');
  }

  function drawDialogue(s) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 600, 1280, 60);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 600, 1280, 2);
    // Portrait: Wren's face in a gold ring.
    ctx.fillStyle = PALETTE.wrenCloak;
    ellipse(42, 630, 20, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(42, 630, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.wrenSkin;
    ellipse(42, 628, 8, 9);
    ctx.fill();
    ctx.fillStyle = PALETTE.wrenHair;
    ctx.beginPath();
    ctx.arc(42, 624, 9, Math.PI, Math.PI * 2);
    ctx.fill();
    text('WREN', 72, 622, 12, UI_FONT, PALETTE.gold, 'left', '700');
    const lines = wrapLines(s.dialogue, 1120, 21, FONT);
    lines.forEach((line, i) => text(line, 72, 646 + i * 24, 21, FONT, PALETTE.text));
  }

  function drawItemIcon(id, x, y, size) {
    if (id === 'key') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y - 4, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 5, y + 1);
      ctx.lineTo(x + 16, y + 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 8);
      ctx.lineTo(x + 16, y + 4);
      ctx.moveTo(x + 15, y + 11);
      ctx.lineTo(x + 19, y + 7);
      ctx.stroke();
    } else if (id === 'oil') {
      ctx.fillStyle = '#8a7a3a';
      rr(x - 11, y - 6, 22, 16, 3);
      ctx.fill();
      ctx.fillStyle = '#5c5224';
      ctx.fillRect(x + 9, y - 9, 9, 4);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(x - 4, y - 10, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawInventory(s) {
    ctx.fillStyle = '#10141f';
    ctx.fillRect(0, 660, 1280, 60);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 660, 1280, 2);
    text('INVENTORY', 18, 696, 14, UI_FONT, PALETTE.muted, 'left', '700');
    ITEMS.forEach((item, i) => {
      const x = 130 + i * 64;
      const y = 668;
      const has = s.inventory.includes(item.id);
      const sel = s.selected === item.id;
      ctx.fillStyle = has ? '#232a44' : '#171c2c';
      rr(x, y, 52, 44, 8);
      ctx.fill();
      ctx.strokeStyle = sel ? PALETTE.gold : '#3a435e';
      ctx.lineWidth = sel ? 3 : 2;
      rr(x, y, 52, 44, 8);
      ctx.stroke();
      if (has) drawItemIcon(item.id, x + 26, y + 22, 40);
      else {
        ctx.strokeStyle = '#3a435e';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(x + 26, y + 22, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    const held = s.inventory.map((id) => ITEMS.find((it) => it.id === id).name).join('  ·  ');
    text(held ? `Carrying: ${held}` : 'Carrying: nothing yet', 280, 696, 15, UI_FONT, PALETTE.text);
    if (s.selected) {
      const name = ITEMS.find((it) => it.id === s.selected).name;
      text(`${name} selected — click a hotspot to use it`, 900, 696, 15, UI_FONT, PALETTE.gold, 'left', '700');
    } else {
      text('Click a glowing ring · 1 / 2 select an object · Tab cycles hotspots', 900, 696, 14, UI_FONT, PALETTE.muted);
    }
  }

  function drawBanner(s, screen) {
    if (!s.banner) return;
    // The results panel covers the middle of the screen: keep the banner to play.
    if (screen !== SCREEN_PLAY && screen !== SCREEN_PAUSED) return;
    const a = s.bannerT < 0.3 ? s.bannerT / 0.3 : s.bannerT > 1.9 ? Math.max(0, (2.2 - s.bannerT) / 0.3) : 1;
    ctx.globalAlpha = a;
    ctx.font = `700 30px ${FONT}`;
    const w = ctx.measureText(s.banner).width + 44;
    ctx.fillStyle = 'rgba(16,20,34,0.9)';
    rr(640 - w / 2, 250, w, 52, 26);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    rr(640 - w / 2, 250, w, 52, 26);
    ctx.stroke();
    text(s.banner, 640, 286, 30, FONT, PALETTE.gold, 'center', '700');
    ctx.globalAlpha = 1;
  }

  function overlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(10,13,24,0.72)';
    ctx.fillRect(0, 44, 1280, 556);
    ctx.fillStyle = 'rgba(16,20,34,0.94)';
    rr(340, 180, 600, 300, 16);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    rr(340, 180, 600, 300, 16);
    ctx.stroke();
    text(title, 640, 250, 40, FONT, accent, 'center', '700');
    lines.forEach((line, i) => text(line, 640, 300 + i * 30, 19, FONT, PALETTE.text, 'center'));
  }

  function rankFor(seconds) {
    if (seconds < 180) return 'MASTER KEEPER';
    if (seconds < 300) return 'KEEPER OF THE LIGHT';
    return 'KEEPER, BY A WHISKER';
  }

  function draw(s, screen, best) {
    const t = s.time;
    ctx.clearRect(0, 0, 1280, 720);
    ctx.fillStyle = '#10141f';
    ctx.fillRect(0, 0, 1280, 720);
    drawSky(s, t);
    drawSea(s, t);
    drawShip(s);
    drawRocks();
    drawGround(s, t);
    drawCottage(s, t);
    drawJetty(s, t);
    drawBoat(s, t);
    drawLighthouse(s, t);
    drawWren(s, t);
    // The rings show on the title too: the cover shot must read as a game at a glance.
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_TITLE) drawHotspots(s, t);
    drawRain(s);
    drawBanner(s, screen);
    drawTopBar(s);
    drawDialogue(s);
    drawInventory(s);

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(10,13,24,0.45)';
      ctx.fillRect(0, 44, 1280, 556);
      // A solid panel behind the title block so the sea's wave lines cannot
      // strike through the text.
      ctx.fillStyle = 'rgba(10,13,24,0.72)';
      rr(300, 168, 680, 300, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(242,201,76,0.5)';
      ctx.lineWidth = 1.5;
      rr(300, 168, 680, 300, 18);
      ctx.stroke();
      text('WREN & THE', 640, 210, 54, FONT, PALETTE.text, 'center', '700');
      text('LANTERN OF LOWTIDE', 640, 272, 54, FONT, PALETTE.gold, 'center', '700');
      text('A point-and-click tale of one dark lamp, one small boat, and a ship in the storm.', 640, 320, 20, FONT, PALETTE.text, 'center');
      text('Click the glowing rings. Carry what you find. Light the lamp.', 640, 352, 19, FONT, PALETTE.muted, 'center');
      const pulse = 0.7 + Math.sin(t * 3) * 0.3;
      ctx.globalAlpha = pulse;
      text('— Click to begin —', 640, 420, 24, FONT, PALETTE.gold, 'center', '700');
      ctx.globalAlpha = 1;
      if (best > 0) text(`Fastest lighting: ${Math.floor(best / 60)}:${String(best % 60).padStart(2, '0')}`, 640, 458, 17, UI_FONT, PALETTE.muted, 'center');
    } else if (screen === SCREEN_PAUSED) {
      overlay('PAUSED', ['The storm waits for no one — but it waits for you.', 'Press P or click to carry on.'], PALETTE.gold);
    } else if (screen === SCREEN_WON) {
      const secs = Math.round(s.elapsed);
      overlay('THE LIGHT IS LIT', [
        `The Meridian turns for open water — ${secs}s, ${s.clicks} clicks.`,
        `Rank: ${rankFor(secs)}`,
        'Press R to play again.',
      ], PALETTE.gold);
    } else if (screen === SCREEN_LOST) {
      overlay('TOO LATE', [
        'The storm clock ran out — the Meridian struck the rocks.',
        'Press R to try again, quicker this time.',
      ], PALETTE.danger);
    }
  }

  return { draw, clockText };
}

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_WON, SCREEN_LOST };
