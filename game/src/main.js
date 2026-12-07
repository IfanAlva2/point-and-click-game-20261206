// Warung Kopi Ingatan — bootstrap, game loop and input. Click a hotspot and
// the grandchild walks there at once, then the action answers; clicks answer
// immediately, nothing ever makes the player wait.
import { CANVAS_W, CANVAS_H, GROUND_Y, PALETTE, STRINGS } from './config.js';
import { drawScene } from './scene.js';
import { drawMbokSri, drawPlayer } from './characters.js';
import { HOTSPOTS, hotspotAt, verbFor, drawHotspots } from './hotspots.js';
import { NODES, visibleChoices, enterNode, drawDialogue, choiceRect } from './dialogue.js';
import { ITEMS, slotAt, slotRect, drawInventory } from './inventory.js';
import { createState, activateHotspot, useItemOnHotspot, epilogLines } from './puzzle.js';
import { SoundFX } from './audio.js';
import { parseShot, shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new SoundFX();

const shot = parseShot();
let state;
let dialogueId = null;
let playerX;
let walkPhase = 0;
let facing = 1;
let targetX = null;
let pendingAction = null;
let frozenTime = null;

if (shot) {
  const built = shotState(shot);
  state = built.state;
  dialogueId = built.dialogueId;
  playerX = built.playerX;
  frozenTime = built.frozenTime;
  if (dialogueId) enterNode(state, dialogueId);
} else {
  state = createState();
  playerX = 420;
}

let mouse = { x: -1, y: -1 };
let hoveredHotspot = null;
let hoveredChoice = -1;
let hoveredSlot = -1;
let hoveredAgain = false;
let selectedItemId = null;
let hint = STRINGS.hintIdle;
let muted = false;
let lastStepAt = 0;

const MUTE_RECT = { x: CANVAS_W - 150, y: 14, w: 126, h: 30 };
const AGAIN_RECT = { x: CANVAS_W / 2 - 90, y: 560, w: 180, h: 44 };

function toGameCoords(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * CANVAS_W,
    y: ((event.clientY - r.top) / r.height) * CANVAS_H,
  };
}

function currentNode() {
  return dialogueId ? NODES[dialogueId] : null;
}

function openDialogue(nodeId) {
  if (!nodeId) {
    dialogueId = null;
    return;
  }
  enterNode(state, nodeId);
  dialogueId = nodeId;
}

function closeDialogue() {
  dialogueId = null;
  hoveredChoice = -1;
}

function startWalkTo(x, action) {
  targetX = x;
  pendingAction = action;
  facing = x >= playerX ? 1 : -1;
  closeDialogue();
}

function finishWalk() {
  targetX = null;
  const action = pendingAction;
  pendingAction = null;
  if (!action) return;
  if (action.kind === 'hotspot') {
    sfx.pluck();
    openDialogue(activateHotspot(state, action.hotspotId));
  } else if (action.kind === 'use') {
    const result = useItemOnHotspot(state, action.itemId, action.hotspotId);
    selectedItemId = null;
    if (result === 'ending') {
      sfx.chime();
    } else if (result) {
      sfx.pluck();
      openDialogue(result);
    } else {
      sfx.click();
    }
  }
}

function onHotspotClick(hotspot) {
  if (selectedItemId) {
    startWalkTo(hotspot.walkTo, { kind: 'use', itemId: selectedItemId, hotspotId: hotspot.id });
  } else {
    startWalkTo(hotspot.walkTo, { kind: 'hotspot', hotspotId: hotspot.id });
  }
}

function pickChoice(i) {
  const node = currentNode();
  if (!node) return;
  const choices = visibleChoices(node, state);
  const choice = choices[i];
  if (!choice) return;
  sfx.click();
  if (choice.effect) choice.effect(state);
  if (choice.next) openDialogue(choice.next);
  else closeDialogue();
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toGameCoords(event);
  hoveredHotspot = currentNode() ? null : hotspotAt(mouse.x, mouse.y);
  hoveredSlot = slotAt(mouse.x, mouse.y);
  const node = currentNode();
  hoveredChoice = -1;
  if (node) {
    const choices = visibleChoices(node, state);
    choices.forEach((_, i) => {
      const r = choiceRect(i);
      if (mouse.x >= r.x && mouse.x <= r.x + r.w && mouse.y >= r.y && mouse.y <= r.y + r.h) {
        hoveredChoice = i;
      }
    });
  }
  hoveredAgain = state.ended
    && mouse.x >= AGAIN_RECT.x && mouse.x <= AGAIN_RECT.x + AGAIN_RECT.w
    && mouse.y >= AGAIN_RECT.y && mouse.y <= AGAIN_RECT.y + AGAIN_RECT.h;
  const verb = verbFor(hoveredHotspot, selectedItemId ? ITEMS[selectedItemId] : null);
  canvas.style.cursor = hoveredChoice >= 0 || hoveredSlot >= 0 || hoveredAgain
    || (mouse.x >= MUTE_RECT.x && mouse.x <= MUTE_RECT.x + MUTE_RECT.w && mouse.y >= MUTE_RECT.y && mouse.y <= MUTE_RECT.y + MUTE_RECT.h)
    ? 'pointer'
    : verb ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const p = toGameCoords(event);
  // Mute toggle.
  if (p.x >= MUTE_RECT.x && p.x <= MUTE_RECT.x + MUTE_RECT.w && p.y >= MUTE_RECT.y && p.y <= MUTE_RECT.y + MUTE_RECT.h) {
    muted = sfx.toggleMute();
    return;
  }
  // Ending screen: play again.
  if (state.ended) {
    if (p.x >= AGAIN_RECT.x && p.x <= AGAIN_RECT.x + AGAIN_RECT.w && p.y >= AGAIN_RECT.y && p.y <= AGAIN_RECT.y + AGAIN_RECT.h) {
      state = createState();
      playerX = 420;
      selectedItemId = null;
      hint = STRINGS.hintIdle;
      closeDialogue();
      sfx.click();
    }
    return;
  }
  // Dialogue choice.
  const node = currentNode();
  if (node) {
    const choices = visibleChoices(node, state);
    for (let i = 0; i < choices.length; i += 1) {
      const r = choiceRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        pickChoice(i);
        return;
      }
    }
    return; // Clicks elsewhere while talking do nothing.
  }
  // Inventory slot.
  const slot = slotAt(p.x, p.y);
  if (slot >= 0 && slot < state.inventory.length) {
    const itemId = state.inventory[slot];
    selectedItemId = selectedItemId === itemId ? null : itemId;
    hint = selectedItemId ? `${ITEMS[itemId].desc} ${STRINGS.hintSelected}` : STRINGS.hintIdle;
    sfx.click();
    return;
  }
  // Hotspot.
  const hotspot = hotspotAt(p.x, p.y);
  if (hotspot) {
    onHotspotClick(hotspot);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDialogue();
  if (event.key >= '1' && event.key <= '3') pickChoice(Number(event.key) - 1);
  if (event.key === 'm' || event.key === 'M') muted = sfx.toggleMute();
});

function drawCursorVerb() {
  if (mouse.x < 0 || currentNode() || state.ended) return;
  const verb = verbFor(hoveredHotspot, selectedItemId ? ITEMS[selectedItemId] : null);
  if (!verb) return;
  const label = selectedItemId && hoveredHotspot
    ? `${verb} pada ${hoveredHotspot.label}`
    : verb;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(mouse.x + 16, CANVAS_W - w - 8);
  const y = Math.max(mouse.y - 30, 8);
  ctx.fillStyle = 'rgba(20, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 9, y + 18);
}

function drawEnding(ctx, t) {
  ctx.fillStyle = 'rgba(15, 8, 20, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Let the open door's warm light cut through the dim overlay, so the
  // ending shot shows the open doorway, not just the text.
  if (state.doorOpen) {
    const glow = ctx.createRadialGradient(1100, 415, 10, 1100, 415, 200);
    glow.addColorStop(0, 'rgba(255, 205, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 205, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(900, 215, 400, 400);
    ctx.fillStyle = 'rgba(255, 205, 120, 0.30)';
    ctx.beginPath();
    ctx.moveTo(1074, 480);
    ctx.lineTo(1126, 480);
    ctx.lineTo(1180, 560);
    ctx.lineTo(1020, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 223, 158, 0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1068, 350, 64, 130);
  }
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(STRINGS.endingTitle, CANVAS_W / 2, 130);
  ctx.font = '19px Georgia, serif';
  epilogLines(state).forEach((line, i) => {
    ctx.fillText(line, CANVAS_W / 2, 180 + i * 28);
  });
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(STRINGS.memoryTitle, CANVAS_W / 2, 360);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '17px Georgia, serif';
  state.memory.forEach((m, i) => {
    ctx.fillText(`• ${m}`, CANVAS_W / 2, 392 + i * 26);
  });
  // Play again button.
  ctx.fillStyle = hoveredAgain ? PALETTE.choiceHover : PALETTE.choice;
  ctx.beginPath();
  ctx.roundRect(AGAIN_RECT.x, AGAIN_RECT.y, AGAIN_RECT.w, AGAIN_RECT.h, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(STRINGS.again, CANVAS_W / 2, AGAIN_RECT.y + 29);
  ctx.textAlign = 'left';
}

function drawMute(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 24, 0.72)';
  ctx.beginPath();
  ctx.roundRect(MUTE_RECT.x, MUTE_RECT.y, MUTE_RECT.w, MUTE_RECT.h, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(muted ? STRINGS.muteOff : STRINGS.muteOn, MUTE_RECT.x + MUTE_RECT.w / 2, MUTE_RECT.y + 20);
  ctx.textAlign = 'left';
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 24, 0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 14, 330, 62, 9);
  ctx.fill();
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(STRINGS.title, 28, 42);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(STRINGS.subtitle, 28, 64);
}

function frame(now) {
  const t = frozenTime !== null ? frozenTime : now / 1000;
  // Walk toward the target; a step sound every 0.28 s.
  const walking = targetX !== null;
  if (walking) {
    const speed = 260;
    const dt = 1 / 60;
    const dx = targetX - playerX;
    const step = Math.sign(dx) * speed * dt;
    playerX = Math.abs(dx) <= Math.abs(step) ? targetX : playerX + step;
    walkPhase += dt * 9;
    if (now - lastStepAt > 280) {
      lastStepAt = now;
      sfx.step();
    }
    if (playerX === targetX) finishWalk();
  }
  drawScene(ctx, state, t);
  drawMbokSri(ctx, 640, 430, t);
  drawPlayer(ctx, playerX, GROUND_Y, walkPhase, facing, walking);
  drawHotspots(ctx, state, hoveredHotspot, t);
  drawInventory(ctx, state, selectedItemId, hoveredSlot, hint);
  const node = currentNode();
  if (node) drawDialogue(ctx, node, state, hoveredChoice);
  drawTitle(ctx);
  drawMute(ctx);
  drawCursorVerb();
  if (state.ended) drawEnding(ctx, t);
  if (frozenTime === null) requestAnimationFrame(frame);
}

// In shot mode render exactly one frozen frame, then stop.
if (frozenTime !== null) {
  frame(frozenTime * 1000);
} else {
  requestAnimationFrame(frame);
}
