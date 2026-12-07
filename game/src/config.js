// Warung Kopi Ingatan — shared constants: canvas size, palette, layout, strings.
// One clear job: every other module reads its numbers and words from here.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 560;

export const PALETTE = {
  skyTop: '#2b1a4e',
  skyMid: '#c65d7b',
  skyLow: '#f2a65a',
  sun: '#ffd9a0',
  hillFar: '#5a3a6e',
  hillNear: '#3c2a52',
  ground: '#6b4a2f',
  groundLight: '#8a6238',
  road: '#a97e4f',
  treeTrunk: '#4a2f1d',
  treeLeaf: '#2f5d33',
  treeLeafLight: '#4a7d3a',
  treeLeafWarm: '#7d8a3a',
  warungWood: '#7a4a26',
  warungWoodDark: '#5d3418',
  warungRoof: '#a8432a',
  warungRoofDark: '#7e2f1c',
  wallCream: '#e8d5a8',
  wallShadow: '#c9ae7d',
  lampGlow: '#ffca6a',
  doorBrown: '#5d3a1e',
  doorLight: '#ffdf9e',
  kebaya: '#8e2f4a',
  kebayaDark: '#6e2138',
  skin: '#d9a066',
  skinDark: '#b57e4e',
  hair: '#241a12',
  shirt: '#2f6d8f',
  pants: '#3a2e26',
  panel: 'rgba(20, 12, 24, 0.88)',
  panelEdge: '#c9a86a',
  textCream: '#f5e8c8',
  textMuted: '#cbb98f',
  accent: '#ffca6a',
  choice: '#2a1a33',
  choiceHover: '#4a2f5d',
  slot: '#241a2e',
  slotEdge: '#8a6f4d',
  slotSelected: '#ffca6a',
};

export const STRINGS = {
  title: 'Warung Kopi Ingatan',
  subtitle: 'sebuah kisah pulang kampung',
  hintIdle: 'Klik Mbok Sri, Rumah, atau Pohon Mangga. Klik benda di tas untuk memilihnya.',
  hintSelected: 'Benda dipilih — klik hotspot untuk memakainya, atau klik benda lain.',
  muteOn: 'Suara: nyala (M)',
  muteOff: 'Suara: mati (M)',
  again: 'Main lagi',
  endingTitle: 'Rumah itu akhirnya terbuka.',
  memoryTitle: 'Yang Mbok Sri ingat tentangmu:',
};
