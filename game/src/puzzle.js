// Warung Kopi Ingatan — the story state machine. Pure functions over a plain
// state object: no DOM, no canvas, so Node can test the whole honest path
// from the first click to the open door.
import { NODES, enterNode } from './dialogue.js';

export function createState() {
  return {
    knows: false,
    lied: false,
    honest: false,
    apologized: false,
    suratGiven: false,
    hasKey: false,
    doorOpen: false,
    treeChecked: false,
    ended: false,
    inventory: ['foto', 'surat'],
    memory: [],
    shotMode: false,
  };
}

/** Plain click on a hotspot (no item in hand): which dialogue node answers. */
export function activateHotspot(state, hotspotId) {
  if (hotspotId === 'mbok') {
    if (state.hasKey) return 'sudah';
    if (state.knows && (state.honest || state.apologized)) return 'jujur';
    if (state.lied) return 'bohong';
    return 'greet';
  }
  if (hotspotId === 'pohon') return state.treeChecked ? 'pohonLagi' : 'pohon';
  if (hotspotId === 'rumah') return state.doorOpen ? null : 'rumahTerkunci';
  return null;
}

/**
 * Use an inventory item on a hotspot. Returns a dialogue node id, or the
 * string 'ending' when the key opens the door, or null for no effect.
 */
export function useItemOnHotspot(state, itemId, hotspotId) {
  if (hotspotId === 'mbok' && itemId === 'foto') {
    if (state.knows) return 'mbokFotoLagi';
    enterNode(state, 'kenal');
    return 'kenal';
  }
  if (hotspotId === 'mbok' && itemId === 'surat') {
    if (state.knows && (state.honest || state.apologized)) {
      enterNode(state, 'kunci');
      return 'kunci';
    }
    return 'mbokSuratAwal';
  }
  if (hotspotId === 'rumah' && itemId === 'kunci') {
    state.doorOpen = true;
    state.ended = true;
    return 'ending';
  }
  if (hotspotId === 'rumah') return 'rumahSalah';
  if (hotspotId === 'pohon') return state.treeChecked ? 'pohonLagi' : 'pohon';
  return null;
}

/** The epilog shown on the ending screen, with the memory log Mbok Sri kept. */
export function epilogLines(state) {
  const lines = [
    'Pintu rumah Nenek Lastri terbuka. Cahaya hangat tumpah ke halaman,',
    'dan aroma kayu tua menyambutmu pulang. Rumah ini tidak jadi dijual.',
    'Esok pagi, kamu akan menyeduh kopi di warung Mbok Sri — dan mendengar',
    'semua cerita masa kecilmu, dari orang yang mengingatnya paling baik.',
  ];
  if (state.lied && state.apologized) {
    lines.push('Kamu sempat berbohong — lalu meminta maaf. Mbok Sri mengingat keduanya.');
  } else if (state.honest) {
    lines.push('Kamu jujur sejak awal. Itulah yang membuat Mbok Sri percaya padamu.');
  }
  return lines;
}

export { NODES };
