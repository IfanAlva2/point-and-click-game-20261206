// Warung Kopi Ingatan — the painted scene: dusk sky, old mango tree, the warung
// with its petromaks lamp, and the locked ancestral house. Pure canvas drawing,
// no external assets. Deterministic: fireflies come from a seeded generator so a
// screenshot taken twice looks the same.
import { CANVAS_W, CANVAS_H, GROUND_Y, PALETTE } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIREFLIES = (() => {
  const rnd = mulberry32(20261207);
  const list = [];
  for (let i = 0; i < 26; i += 1) {
    list.push({
      x: 40 + rnd() * (CANVAS_W - 80),
      y: 300 + rnd() * 220,
      r: 1.2 + rnd() * 1.6,
      phase: rnd() * Math.PI * 2,
      speed: 0.4 + rnd() * 0.9,
    });
  }
  return list;
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 470);
  // Low sun, half sunk behind the hills.
  const sunY = 392 + Math.sin(t * 0.1) * 1.5;
  const glow = ctx.createRadialGradient(1010, sunY, 8, 1010, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 217, 160, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 170, 90, 0.45)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(830, sunY - 160, 360, 320);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1010, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // Thin dusk clouds.
  ctx.fillStyle = 'rgba(255, 190, 140, 0.28)';
  for (const [cx, cy, cw] of [[180, 110, 190], [430, 78, 150], [760, 130, 210]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills, far then near.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.bezierCurveTo(220, 380, 420, 430, 640, 420);
  ctx.bezierCurveTo(860, 410, 1040, 440, 1280, 400);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.bezierCurveTo(260, 430, 520, 455, 800, 440);
  ctx.bezierCurveTo(1000, 430, 1160, 450, 1280, 438);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 460, 0, CANVAS_H);
  g.addColorStop(0, PALETTE.groundLight);
  g.addColorStop(1, PALETTE.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, CANVAS_W, CANVAS_H - 460);
  // Dirt road the grandchild walks on.
  ctx.fillStyle = PALETTE.road;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.bezierCurveTo(320, 600, 700, 585, 1280, 600);
  ctx.lineTo(1280, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and pebbles.
  ctx.strokeStyle = 'rgba(60, 90, 40, 0.8)';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[90, 500], [210, 640], [420, 495], [880, 500], [1180, 640], [1240, 505], [60, 690], [700, 690]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 12);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 13);
    ctx.moveTo(gx + 2, gy);
    ctx.lineTo(gx + 2, gy - 15);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40, 25, 12, 0.5)';
  for (const [px, py, pr] of [[150, 620, 4], [520, 630, 3], [960, 620, 4], [340, 690, 3], [1120, 690, 4]]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMangoTree(ctx, t) {
  // Old mango tree on the left: thick leaning trunk, wide warm canopy.
  ctx.fillStyle = PALETTE.treeTrunk;
  ctx.beginPath();
  ctx.moveTo(120, 560);
  ctx.bezierCurveTo(130, 430, 110, 360, 150, 280);
  ctx.bezierCurveTo(165, 250, 185, 250, 195, 275);
  ctx.bezierCurveTo(180, 340, 200, 430, 210, 560);
  ctx.closePath();
  ctx.fill();
  // A low branch reaching over the road.
  ctx.beginPath();
  ctx.moveTo(165, 330);
  ctx.bezierCurveTo(230, 300, 280, 310, 320, 340);
  ctx.lineTo(315, 356);
  ctx.bezierCurveTo(270, 330, 220, 335, 168, 355);
  ctx.closePath();
  ctx.fill();
  const blobs = [
    [170, 210, 120, 80, PALETTE.treeLeaf],
    [90, 250, 80, 60, PALETTE.treeLeafLight],
    [260, 230, 95, 70, PALETTE.treeLeaf],
    [180, 150, 95, 60, PALETTE.treeLeafWarm],
    [300, 290, 60, 42, PALETTE.treeLeafLight],
  ];
  for (const [bx, by, rx, ry, color] of blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A few mangoes catching the dusk light.
  ctx.fillStyle = '#d98a2b';
  for (const [mx, my] of [[120, 270], [230, 285], [285, 255], [170, 300]]) {
    ctx.beginPath();
    ctx.ellipse(mx, my, 7, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The childhood carving, visible when the tree is examined.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('A + M', 138, 430);
}

function drawWarung(ctx, t, lampFlicker) {
  const x0 = 470;
  // Stall posts and roof.
  ctx.fillStyle = PALETTE.warungWoodDark;
  ctx.fillRect(x0, 250, 14, 230);
  ctx.fillRect(x0 + 346, 250, 14, 230);
  ctx.fillStyle = PALETTE.warungRoof;
  ctx.beginPath();
  ctx.moveTo(x0 - 30, 258);
  ctx.lineTo(x0 + 180, 178);
  ctx.lineTo(x0 + 390, 258);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.warungRoofDark;
  ctx.beginPath();
  ctx.moveTo(x0 - 30, 258);
  ctx.lineTo(x0 + 180, 178);
  ctx.lineTo(x0 + 180, 196);
  ctx.lineTo(x0 - 30, 270);
  ctx.closePath();
  ctx.fill();
  // Roof tile lines.
  ctx.strokeStyle = 'rgba(60, 15, 5, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const rx = x0 - 30 + i * 70;
    ctx.beginPath();
    ctx.moveTo(rx, 258 - (i <= 3 ? i * 13 : (6 - i) * 13));
    ctx.lineTo(rx + 18, 258 - (i <= 3 ? i * 13 : (6 - i) * 13) + 8);
    ctx.stroke();
  }
  // Back wall and counter.
  ctx.fillStyle = PALETTE.wallCream;
  ctx.fillRect(x0 + 14, 300, 332, 130);
  ctx.fillStyle = PALETTE.wallShadow;
  ctx.fillRect(x0 + 14, 300, 332, 10);
  // Hanging sign: the warung's name, painted on the counter front so the
  // space above Mbok Sri stays clear for her hotspot marker.
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG MBOK SRI', x0 + 180, 510);
  ctx.textAlign = 'left';
  // Counter.
  ctx.fillStyle = PALETTE.warungWood;
  roundRect(ctx, x0 - 6, 430, 372, 26, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.warungWoodDark;
  ctx.fillRect(x0 - 6, 456, 372, 104);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x0 - 6 + i * 93, 456);
    ctx.lineTo(x0 - 6 + i * 93, 560);
    ctx.stroke();
  }
  // Jars and cups on the counter.
  ctx.fillStyle = '#c98a4b';
  roundRect(ctx, x0 + 22, 402, 34, 28, 4);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, x0 + 66, 408, 26, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  roundRect(ctx, x0 + 300, 410, 24, 20, 3);
  ctx.fill();
  ctx.fillStyle = '#5d3418';
  ctx.fillRect(x0 + 306, 404, 12, 8);
  // Petromaks lamp hanging from the roof's right side, glowing and flickering
  // softly (kept clear of Mbok Sri's head so she reads by silhouette).
  const lampX = x0 + 290;
  const lampY = 300;
  const glowR = 110 + lampFlicker * 14;
  const glow = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, glowR);
  glow.addColorStop(0, `rgba(255, 202, 106, ${0.55 + lampFlicker * 0.12})`);
  glow.addColorStop(1, 'rgba(255, 202, 106, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lampX - glowR, lampY - glowR, glowR * 2, glowR * 2);
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lampX, 258);
  ctx.lineTo(lampX, 286);
  ctx.stroke();
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.moveTo(lampX - 12, 286);
  ctx.lineTo(lampX + 12, 286);
  ctx.lineTo(lampX + 8, 296);
  ctx.lineTo(lampX - 8, 296);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.beginPath();
  ctx.ellipse(lampX, 308, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 230, 0.9)';
  ctx.beginPath();
  ctx.ellipse(lampX - 3, 305, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Warm light pool on the counter.
  ctx.fillStyle = `rgba(255, 202, 106, ${0.10 + lampFlicker * 0.04})`;
  ctx.beginPath();
  ctx.ellipse(lampX, 445, 150, 22, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHouse(ctx, state, t) {
  const x0 = 950;
  // Main body and joglo-style roof.
  ctx.fillStyle = PALETTE.wallCream;
  ctx.fillRect(x0, 300, 290, 180);
  ctx.fillStyle = PALETTE.wallShadow;
  ctx.fillRect(x0, 300, 290, 12);
  ctx.fillStyle = '#6e4a2a';
  ctx.beginPath();
  ctx.moveTo(x0 - 24, 306);
  ctx.lineTo(x0 + 145, 210);
  ctx.lineTo(x0 + 314, 306);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#54371d';
  ctx.beginPath();
  ctx.moveTo(x0 - 24, 306);
  ctx.lineTo(x0 + 145, 210);
  ctx.lineTo(x0 + 145, 232);
  ctx.lineTo(x0 - 24, 318);
  ctx.closePath();
  ctx.fill();
  // Roof ridge.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x0 + 105, 196, 80, 18);
  // Windows, warm inside.
  for (const wx of [x0 + 28, x0 + 208]) {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(wx, 340, 54, 64);
    ctx.fillStyle = '#ffdf9e';
    ctx.fillRect(wx + 5, 345, 44, 54);
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + 27, 345);
    ctx.lineTo(wx + 27, 399);
    ctx.moveTo(wx + 5, 372);
    ctx.lineTo(wx + 49, 372);
    ctx.stroke();
  }
  // Door: locked with a padlock, or open with warm light spilling out.
  const dx = x0 + 118;
  if (state.doorOpen) {
    ctx.fillStyle = '#2a1608';
    ctx.fillRect(dx, 350, 64, 130);
    const light = ctx.createLinearGradient(dx, 350, dx, 480);
    light.addColorStop(0, 'rgba(255, 223, 158, 0.95)');
    light.addColorStop(1, 'rgba(255, 190, 100, 0.55)');
    ctx.fillStyle = light;
    ctx.fillRect(dx + 6, 356, 52, 124);
    ctx.fillStyle = 'rgba(255, 223, 158, 0.35)';
    ctx.beginPath();
    ctx.moveTo(dx + 6, 480);
    ctx.lineTo(dx + 58, 480);
    ctx.lineTo(dx + 110, 560);
    ctx.lineTo(dx - 46, 560);
    ctx.closePath();
    ctx.fill();
    // Open door panel swung inward.
    ctx.fillStyle = PALETTE.doorBrown;
    ctx.fillRect(dx + 44, 356, 14, 124);
  } else {
    ctx.fillStyle = PALETTE.doorBrown;
    ctx.fillRect(dx, 350, 64, 130);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx + 4, 354, 56, 122);
    ctx.beginPath();
    ctx.moveTo(dx + 32, 354);
    ctx.lineTo(dx + 32, 476);
    ctx.stroke();
    // Rusted padlock.
    ctx.fillStyle = '#8a7a5a';
    ctx.beginPath();
    ctx.arc(dx + 32, 420, 9, Math.PI, 0);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#8a7a5a';
    ctx.stroke();
    ctx.fillStyle = '#a8935a';
    roundRect(ctx, dx + 20, 420, 24, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2a12';
    ctx.beginPath();
    ctx.arc(dx + 32, 430, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stone step.
  ctx.fillStyle = '#9a8a72';
  ctx.fillRect(dx - 14, 480, 92, 14);
  ctx.fillRect(dx - 22, 494, 108, 14);
}

function drawFireflies(ctx, t) {
  for (const f of FIREFLIES) {
    const wobble = Math.sin(t * f.speed + f.phase) * 8;
    const alpha = 0.35 + 0.6 * Math.abs(Math.sin(t * f.speed * 1.7 + f.phase));
    ctx.fillStyle = `rgba(220, 255, 130, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(f.x + wobble, f.y + Math.cos(t * f.speed + f.phase) * 5, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the whole scene. `state` carries doorOpen; `t` is seconds of scene time. */
export function drawScene(ctx, state, t) {
  const lampFlicker = 0.5 + 0.5 * Math.sin(t * 7.3) * 0.4 + 0.5 * Math.sin(t * 13.7) * 0.3;
  drawSky(ctx, t);
  drawGround(ctx);
  drawMangoTree(ctx, t);
  drawHouse(ctx, state, t);
  drawWarung(ctx, t, lampFlicker);
  drawFireflies(ctx, t);
}
