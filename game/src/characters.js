// Warung Kopi Ingatan — the two people: Mbok Sri behind her counter (kebaya,
// sanggul, readable by silhouette) and the grandchild who walks to hotspots.
import { PALETTE } from './config.js';

/**
 * Mbok Sri stands behind the warung counter at (x, y) — y is the counter top.
 * She sways almost imperceptibly, like someone who has stood there for decades.
 */
export function drawMbokSri(ctx, x, y, t) {
  const sway = Math.sin(t * 0.8) * 1.5;
  // Kebaya body, visible above the counter.
  ctx.fillStyle = PALETTE.kebaya;
  ctx.beginPath();
  ctx.moveTo(x - 34 + sway, y);
  ctx.bezierCurveTo(x - 38 + sway, y - 52, x - 26 + sway, y - 78, x + sway, y - 84);
  ctx.bezierCurveTo(x + 26 + sway, y - 78, x + 38 + sway, y - 52, x + 34 + sway, y);
  ctx.closePath();
  ctx.fill();
  // Kebaya sash and collar.
  ctx.fillStyle = PALETTE.kebayaDark;
  ctx.beginPath();
  ctx.moveTo(x - 30 + sway, y - 30);
  ctx.lineTo(x + 30 + sway, y - 30);
  ctx.lineTo(x + 30 + sway, y - 20);
  ctx.lineTo(x - 30 + sway, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e8c8';
  ctx.beginPath();
  ctx.moveTo(x - 10 + sway, y - 84);
  ctx.lineTo(x + sway, y - 70);
  ctx.lineTo(x + 10 + sway, y - 84);
  ctx.closePath();
  ctx.fill();
  // Arms resting on the counter.
  ctx.strokeStyle = PALETTE.skin;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 26 + sway, y - 52);
  ctx.quadraticCurveTo(x - 40 + sway, y - 20, x - 30 + sway, y - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 26 + sway, y - 52);
  ctx.quadraticCurveTo(x + 40 + sway, y - 20, x + 30 + sway, y - 2);
  ctx.stroke();
  // Head and sanggul (hair bun) — her silhouette.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x + sway, y - 104, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x + sway, y - 108, 17, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + sway - 2, y - 122, 9, 0, Math.PI * 2);
  ctx.fill();
  // Hairpin.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + sway - 8, y - 124);
  ctx.lineTo(x + sway + 6, y - 118);
  ctx.stroke();
  // Kind eyes, soft smile, wrinkles of a long life.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x + sway - 6, y - 106, 1.8, 0, Math.PI * 2);
  ctx.arc(x + sway + 6, y - 106, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 70, 40, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + sway, y - 98, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + sway - 12, y - 112);
  ctx.lineTo(x + sway - 8, y - 111);
  ctx.moveTo(x + sway + 8, y - 111);
  ctx.lineTo(x + sway + 12, y - 112);
  ctx.stroke();
}

/**
 * The grandchild: a small figure in a blue shirt, walking with a simple
 * two-leg bob. `phase` advances while walking; `facing` is -1 or 1.
 */
export function drawPlayer(ctx, x, y, phase, facing, walking) {
  const bob = walking ? Math.abs(Math.sin(phase)) * 3 : Math.sin(phase * 0.2) * 0.8;
  const legSwing = walking ? Math.sin(phase) * 9 : 0;
  const armSwing = walking ? Math.sin(phase) * 6 : 0;
  // Legs.
  ctx.strokeStyle = PALETTE.pants;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 34 - bob);
  ctx.lineTo(x - 5 + legSwing, y);
  ctx.moveTo(x, y - 34 - bob);
  ctx.lineTo(x + 5 - legSwing, y);
  ctx.stroke();
  // Shirt.
  ctx.fillStyle = PALETTE.shirt;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 34 - bob);
  ctx.lineTo(x + 9, y - 34 - bob);
  ctx.lineTo(x + 7, y - 62 - bob);
  ctx.lineTo(x - 7, y - 62 - bob);
  ctx.closePath();
  ctx.fill();
  // Batik sash.
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(x - 9, y - 44 - bob, 18, 4);
  // Arms.
  ctx.strokeStyle = PALETTE.skin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 58 - bob);
  ctx.lineTo(x - 12 - armSwing * 0.4, y - 38 - bob);
  ctx.moveTo(x + 8, y - 58 - bob);
  ctx.lineTo(x + 12 + armSwing * 0.4, y - 38 - bob);
  ctx.stroke();
  // Head.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(x, y - 74 - bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x, y - 77 - bob, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  // Eye looking the way he walks.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x + 4 * facing, y - 75 - bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Shadow.
  ctx.fillStyle = 'rgba(20, 10, 5, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}
