// Warung Kopi Ingatan — the inventory strip: two objects, always visible at
// the bottom of the screen. Click an object to pick it up (and read what it
// is), click it again or another slot to change, then click a hotspot to use it.
import { CANVAS_W, PALETTE } from './config.js';

export const ITEMS = {
  foto: {
    id: 'foto',
    name: 'Foto Lama',
    desc: 'Foto usang: kamu kecil, digendong Nenek Lastri di halaman rumah ini.',
  },
  surat: {
    id: 'surat',
    name: 'Surat Wasiat',
    desc: 'Surat wasiat Nenek Lastri — bukti kamu ahli waris rumah ini.',
  },
  kunci: {
    id: 'kunci',
    name: 'Kunci Rumah',
    desc: 'Kunci besi tua rumah Nenek Lastri, baru saja diberikan Mbok Sri.',
  },
};

export const STRIP = { x: 24, y: 656, slot: 150, gap: 12, h: 52 };

export function slotRect(i) {
  return {
    x: STRIP.x + i * (STRIP.slot + STRIP.gap),
    y: STRIP.y,
    w: STRIP.slot,
    h: STRIP.h,
  };
}

export function slotAt(x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.h) return -1;
  for (let i = 0; i < 3; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w) return i;
  }
  return -1;
}

function drawItemIcon(ctx, itemId, x, y) {
  if (itemId === 'foto') {
    ctx.fillStyle = '#f5e8c8';
    ctx.fillRect(x, y, 26, 30);
    ctx.fillStyle = '#7a9ab5';
    ctx.fillRect(x + 2, y + 2, 22, 18);
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 20);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x + 16, y + 16);
    ctx.lineTo(x + 20, y + 11);
    ctx.lineTo(x + 24, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3418';
    ctx.fillRect(x, y + 26, 26, 4);
  } else if (itemId === 'surat') {
    ctx.fillStyle = '#f5e8c8';
    ctx.fillRect(x, y + 2, 28, 26);
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x + 14, y + 16);
    ctx.lineTo(x + 28, y + 2);
    ctx.moveTo(x, y + 28);
    ctx.lineTo(x + 14, y + 15);
    ctx.lineTo(x + 28, y + 28);
    ctx.stroke();
    ctx.fillStyle = '#8e2f4a';
    ctx.beginPath();
    ctx.arc(x + 14, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'kunci') {
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 8, y + 8, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 12);
    ctx.lineTo(x + 26, y + 26);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 22);
    ctx.lineTo(x + 26, y + 18);
    ctx.moveTo(x + 25, y + 26);
    ctx.lineTo(x + 29, y + 22);
    ctx.stroke();
  }
}

/** Draw the strip: slots for the carried items plus a hint line on the right. */
export function drawInventory(ctx, state, selectedId, hoveredSlot, hint) {
  ctx.fillStyle = 'rgba(20, 12, 24, 0.72)';
  ctx.fillRect(0, 648, CANVAS_W, 72);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 648, CANVAS_W, 2);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS', STRIP.x, STRIP.y - 8);
  state.inventory.forEach((itemId, i) => {
    const item = ITEMS[itemId];
    const r = slotRect(i);
    const selected = selectedId === itemId;
    const hovered = hoveredSlot === i;
    ctx.fillStyle = PALETTE.slot;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.slotSelected : hovered ? PALETTE.accent : PALETTE.slotEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, itemId, r.x + 10, r.y + 11);
    ctx.fillStyle = selected ? PALETTE.accent : PALETTE.textCream;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(item.name, r.x + 44, r.y + 22);
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(selected ? 'dipilih' : 'klik untuk memakai', r.x + 44, r.y + 40);
  });
  // Hint / description line on the right.
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, CANVAS_W - 24, STRIP.y + 22);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('M: suara  •  Esc: tutup dialog  •  1/2/3: pilih jawaban', CANVAS_W - 24, STRIP.y + 42);
  ctx.textAlign = 'left';
}
