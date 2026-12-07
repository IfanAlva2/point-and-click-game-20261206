// Warung Kopi Ingatan — the three hotspots: what they are, where they are,
// which verb answers a click, and the labels the cursor shows.
import { PALETTE } from './config.js';

export const HOTSPOTS = [
  {
    id: 'mbok',
    label: 'Mbok Sri',
    verb: 'Bicara',
    walkTo: 640,
    rect: { x: 556, y: 296, w: 168, h: 174 },
    marker: { x: 640, y: 282 },
  },
  {
    id: 'rumah',
    label: 'Rumah Nenek',
    verb: 'Buka',
    walkTo: 1000,
    rect: { x: 946, y: 200, w: 300, h: 300 },
    marker: { x: 1096, y: 186 },
  },
  {
    id: 'pohon',
    label: 'Pohon Mangga',
    verb: 'Periksa',
    walkTo: 300,
    rect: { x: 36, y: 120, w: 310, h: 380 },
    marker: { x: 190, y: 106 },
  },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

/** The verb the cursor should say: an item in hand changes it to "Pakai …". */
export function verbFor(hotspot, selectedItem) {
  if (!hotspot) return null;
  if (selectedItem) return `Pakai ${selectedItem.name}`;
  return hotspot.verb;
}

function drawMarker(ctx, x, y, t, label) {
  const pulse = 1 + Math.sin(t * 3) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, 0.5);
  ctx.restore();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(label).width + 20;
  ctx.fillStyle = 'rgba(20, 12, 24, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 34, w, 24, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.textCream;
  ctx.fillText(label, x, y - 17);
}

/**
 * Draw hotspot markers. The hovered hotspot always shows its label; in shot
 * mode every hotspot shows its label so the cover reads at a glance.
 */
export function drawHotspots(ctx, state, hovered, t) {
  const showAll = state.shotMode === true;
  for (const h of HOTSPOTS) {
    const active = showAll || (hovered && hovered.id === h.id);
    if (active) drawMarker(ctx, h.marker.x, h.marker.y, t, h.label);
    else {
      ctx.fillStyle = 'rgba(255, 202, 106, 0.85)';
      ctx.beginPath();
      ctx.arc(h.marker.x, h.marker.y, 4 + Math.sin(t * 3 + h.marker.x) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
