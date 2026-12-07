// Warung Kopi Ingatan — deterministic screenshot states. ?shot=cover places
// the game at the opening greeting, ?shot=dialog at the honesty question,
// ?shot=ending at the open door. No waiting, no animation: the same URL always
// renders the same frame (frozen scene time, seeded fireflies).
import { createState } from './puzzle.js';
import { enterNode } from './dialogue.js';

export function parseShot() {
  if (typeof window === 'undefined') return null;
  const shot = new URLSearchParams(window.location.search).get('shot');
  return shot === 'cover' || shot === 'dialog' || shot === 'ending' ? shot : null;
}

/**
 * Build the state for a screenshot. Returns { state, dialogueId, playerX,
 * frozenTime }. `dialogueId` is the node to show, or null.
 */
export function shotState(shot) {
  const state = createState();
  state.shotMode = true;
  if (shot === 'cover') {
    return { state, dialogueId: 'greet', playerX: 55, frozenTime: 2.4 };
  }
  if (shot === 'dialog') {
    state.knows = true;
    state.memory.push('Fotomu — Mbok mengenalimu sebagai cucu Lastri');
    enterNode(state, 'teko');
    return { state, dialogueId: 'teko', playerX: 640, frozenTime: 5.1 };
  }
  // ending
  state.knows = true;
  state.honest = true;
  state.suratGiven = true;
  state.hasKey = true;
  state.inventory = ['foto', 'kunci'];
  state.doorOpen = true;
  state.ended = true;
  state.treeChecked = true;
  state.memory.push(
    'Fotomu — Mbok mengenalimu sebagai cucu Lastri',
    'Kejujuranmu tentang teko yang pecah',
    'Surat wasiat yang kauserahkan ke Mbok Sri',
  );
  return { state, dialogueId: null, playerX: 1000, frozenTime: 8.0 };
}
