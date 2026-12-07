// Warung Kopi Ingatan — the dialogue script. Pure data and pure functions:
// no DOM here, so the puzzle logic can be tested in Node. Each node has a
// speaker, text, and choices; a choice may require an item, set a memory flag,
// and lead to another node. Mbok Sri remembers what the player did.
import { PALETTE } from './config.js';

export const DIALOGUE_RECT = { x: 90, y: 430, w: 1100, h: 218 };
export const CHOICE_H = 34;

function mem(state, text) {
  if (!state.memory.includes(text)) state.memory.push(text);
}

/**
 * The script. `cond(state)` hides a choice; `effect(state)` runs when the
 * player picks it. Flags live on the shared puzzle state.
 */
export const NODES = {
  greet: {
    speaker: 'Mbok Sri',
    text: 'Eh... siapa itu? Warung sudah mau tutup, Nak. Kamu cari siapa, malam-malam begini?',
    choices: [
      { label: 'Tunjukkan Foto Lama', next: 'kenal', need: 'foto' },
      { label: '“Aku cucu Lastri, Mbok.”', next: 'ragu' },
      { label: '“Nanti dulu, Mbok.” (pergi)', next: null },
    ],
  },
  ragu: {
    speaker: 'Mbok Sri',
    text: 'Lastri? Cucu Lastri... Mbok sudah tua, Nak. Wajahmu tidak Mbok ingat. Kalau benar kamu cucunya, buktikan.',
    choices: [
      { label: 'Tunjukkan Foto Lama', next: 'kenal', need: 'foto' },
      { label: '“Baik, Mbok. Nanti aku kembali.” (pergi)', next: null },
    ],
  },
  kenal: {
    speaker: 'Mbok Sri',
    text: 'Kamu... cucu Lastri? Foto ini... ya, ini kamu waktu kecil, yang selalu minta es teh manis dan lari-lari di halaman.',
    onEnter(state) { state.knows = true; mem(state, 'Fotomu — Mbok mengenalimu sebagai cucu Lastri'); },
    choices: [
      { label: '“Mbok ingat aku?”', next: 'teko' },
      { label: '“Aku mau masuk rumah nenek.”', next: 'rumahTanya' },
    ],
  },
  rumahTanya: {
    speaker: 'Mbok Sri',
    text: 'Rumah Lastri itu terkunci, Nak. Kuncinya ada di Mbok. Tapi sebelum itu, Mbok mau tanya satu hal dulu...',
    choices: [
      { label: '“Tanya apa, Mbok?”', next: 'teko' },
      { label: '“Nanti dulu, Mbok.” (pergi)', next: null },
    ],
  },
  teko: {
    speaker: 'Mbok Sri',
    text: 'Teko kesayangan Mbok pecah waktu kamu kecil. Sampai sekarang Mbok ingat bunyinya. Siapa yang memecahkannya, Nak?',
    choices: [
      {
        label: 'JUJUR: “Aku, Mbok. Maafkan aku.”',
        next: 'jujur',
        effect(state) { state.honest = true; mem(state, 'Kejujuranmu tentang teko yang pecah'); },
      },
      {
        label: 'BOHONG: “Bukan aku, Mbok.”',
        next: 'bohong',
        effect(state) { state.lied = true; },
      },
    ],
  },
  jujur: {
    speaker: 'Mbok Sri',
    text: 'Hati yang jujur... Lastri pasti bangga. Kalau benar kamu cucunya, mana surat wasiatnya? Tunjukkan, Nak.',
    choices: [
      { label: 'Serahkan Surat Wasiat', next: 'kunci', need: 'surat' },
      { label: '“Suratnya ada padaku, sebentar.” (pergi)', next: null },
    ],
  },
  bohong: {
    speaker: 'Mbok Sri',
    text: 'Mbok ingat betul, Nak. Mata yang berbohong itu Mbok kenal. Mbok tidak bisa percaya begitu saja.',
    choices: [
      {
        label: 'Minta maaf dengan sungguh-sungguh',
        next: 'maaf',
        effect(state) { state.apologized = true; mem(state, 'Permintaan maafmu — Mbok mengingatnya juga'); },
      },
      { label: '“Baiklah, Mbok.” (pergi)', next: null },
    ],
  },
  maaf: {
    speaker: 'Mbok Sri',
    text: 'Nah, begitu. Orang yang berani minta maaf, Mbok percaya. Sekarang mana surat wasiat Lastri? Tunjukkan, Nak.',
    choices: [
      { label: 'Serahkan Surat Wasiat', next: 'kunci', need: 'surat' },
      { label: '“Sebentar, Mbok.” (pergi)', next: null },
    ],
  },
  kunci: {
    speaker: 'Mbok Sri',
    text: 'Surat ini Mbok simpan baik-baik. Nah... ini Kunci Rumah Lastri. Jaga rumah itu, Nak. Jangan dijual begitu saja, ya?',
    onEnter(state) {
      state.suratGiven = true;
      state.hasKey = true;
      state.inventory = state.inventory.filter((id) => id !== 'surat');
      if (!state.inventory.includes('kunci')) state.inventory.push('kunci');
      mem(state, 'Surat wasiat yang kauserahkan ke Mbok Sri');
    },
    choices: [
      { label: '“Terima kasih, Mbok!”', next: null },
    ],
  },
  sudah: {
    speaker: 'Mbok Sri',
    text: 'Kuncinya sudah di tanganmu, Nak. Rumah Lastri menunggumu. Masuklah, sebelum malam makin larut.',
    choices: [
      { label: '“Terima kasih, Mbok!”', next: null },
    ],
  },
  pohon: {
    speaker: 'Kamu',
    text: 'Di batang pohon ada ukiran kecil: “A + M”. Di bawahnya, tulisan tanganmu dulu, sudah pudar: “kunci rumah di Mbok Sri”. Jadi kuncinya memang dipegang Mbok Sri.',
    onEnter(state) { state.treeChecked = true; },
    choices: [
      { label: '(Kembali)', next: null },
    ],
  },
  pohonLagi: {
    speaker: 'Kamu',
    text: 'Pohon mangga tua ini masih sama seperti dulu. Ukiran “A + M” itu masih di sini — dan daunnya masih berbisik kalau kunci rumah ada di Mbok Sri.',
    choices: [
      { label: '(Kembali)', next: null },
    ],
  },
  rumahTerkunci: {
    speaker: 'Kamu',
    text: 'Pintu terkunci rapat. Gemboknya berkarat, tapi kokoh. Kunci rumah ini pasti dipegang seseorang yang dipercaya nenek.',
    choices: [
      { label: '(Kembali)', next: null },
    ],
  },
  rumahSalah: {
    speaker: 'Kamu',
    text: 'Benda ini tidak bisa membuka gembok itu. Kuncinya pasti ada di tangan seseorang di kampung ini.',
    choices: [
      { label: '(Kembali)', next: null },
    ],
  },
  mbokFotoLagi: {
    speaker: 'Mbok Sri',
    text: 'Foto itu... ya, Mbok sudah mengenalimu, Nak. Sekarang jawab pertanyaan Mbok tentang teko itu.',
    choices: [
      { label: '“Baik, Mbok.”', next: 'teko' },
    ],
  },
  mbokSuratAwal: {
    speaker: 'Mbok Sri',
    text: 'Surat wasiat? Mbok belum tahu kamu siapa, Nak. Cerita dulu — siapa kamu sebenarnya?',
    choices: [
      { label: 'Tunjukkan Foto Lama', next: 'kenal', need: 'foto' },
      { label: '“Nanti dulu, Mbok.” (pergi)', next: null },
    ],
  },
};

export function visibleChoices(node, state) {
  return node.choices.filter((c) => {
    if (c.need && !state.inventory.includes(c.need)) return false;
    if (c.when && !c.when(state)) return false;
    return true;
  });
}

export function enterNode(state, nodeId) {
  const node = NODES[nodeId];
  if (!node) return null;
  if (node.onEnter) node.onEnter(state);
  return node;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Rectangle of choice `i` (0-based) inside the dialogue panel. */
export function choiceRect(i) {
  return {
    x: DIALOGUE_RECT.x + 24,
    y: DIALOGUE_RECT.y + 104 + i * (CHOICE_H + 6),
    w: DIALOGUE_RECT.w - 48,
    h: CHOICE_H,
  };
}

/** Draw the dialogue panel: speaker name, line, and clickable choices. */
export function drawDialogue(ctx, node, state, hoveredChoice) {
  const r = DIALOGUE_RECT;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker name tag.
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(node.speaker, r.x + 24, r.y + 30);
  // Memory line: what Mbok Sri remembers, when the flags say so.
  if (state.memory.length > 0 && node.speaker === 'Mbok Sri') {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(`Mbok Sri mengingat: ${state.memory[state.memory.length - 1]}`, r.x + 24, r.y + 50);
  }
  // The line itself, wrapped.
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, node.text, r.w - 48);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, r.x + 24, r.y + 78 + i * 24);
  });
  // Choices.
  const choices = visibleChoices(node, state);
  choices.forEach((choice, i) => {
    const cr = choiceRect(i);
    ctx.fillStyle = hoveredChoice === i ? PALETTE.choiceHover : PALETTE.choice;
    ctx.beginPath();
    ctx.roundRect(cr.x, cr.y, cr.w, cr.h, 7);
    ctx.fill();
    ctx.strokeStyle = hoveredChoice === i ? PALETTE.accent : 'rgba(201, 168, 106, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.textCream;
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`${i + 1}. ${choice.label}`, cr.x + 12, cr.y + 22);
  });
}
