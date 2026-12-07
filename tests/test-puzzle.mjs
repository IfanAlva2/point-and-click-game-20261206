// Warung Kopi Ingatan — logic tests. Run with `node tests/test-puzzle.mjs`.
// The honest path and the lie-then-apologise path must both reach the open
// door; the puzzle is data, so Node can play it without a browser.
import { createState, activateHotspot, useItemOnHotspot, epilogLines } from '../game/src/puzzle.js';
import { NODES, visibleChoices, enterNode } from '../game/src/dialogue.js';

let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
}

// Pick a dialogue choice by its label prefix.
function pick(state, nodeId, prefix) {
  const node = enterNode(state, nodeId);
  const choices = visibleChoices(node, state);
  const choice = choices.find((c) => c.label.startsWith(prefix));
  if (!choice) throw new Error(`no choice starting with ${prefix} in ${nodeId}`);
  if (choice.effect) choice.effect(state);
  return choice.next;
}

// --- Honest path ---
{
  const s = createState();
  check('start: inventory holds foto + surat', s.inventory.join() === 'foto,surat');
  check('start: door closed', s.doorOpen === false);
  check('talk to Mbok Sri opens greeting', activateHotspot(s, 'mbok') === 'greet');
  check('tree says the key is with Mbok Sri', activateHotspot(s, 'pohon') === 'pohon');
  enterNode(s, 'pohon');
  check('tree examined flag set', s.treeChecked === true);
  check('house is locked without the key', activateHotspot(s, 'rumah') === 'rumahTerkunci');
  check('wrong item on house is refused', useItemOnHotspot(s, 'foto', 'rumah') === 'rumahSalah');
  check('photo shows Mbok Sri who you are', useItemOnHotspot(s, 'foto', 'mbok') === 'kenal');
  check('Mbok Sri knows the player now', s.knows === true);
  check('memory records the photo', s.memory.length === 1);
  const next = pick(s, 'teko', 'JUJUR');
  check('honesty leads to the will question', next === 'jujur');
  check('honest flag set', s.honest === true);
  check('using the will gives the key', useItemOnHotspot(s, 'surat', 'mbok') === 'kunci');
  check('key in hand, will handed over', s.hasKey === true && s.inventory.join() === 'foto,kunci');
  check('key opens the house', useItemOnHotspot(s, 'kunci', 'rumah') === 'ending');
  check('door open, story ended', s.doorOpen === true && s.ended === true);
  check('epilog mentions honesty', epilogLines(s).join(' ').includes('jujur'));
}

// --- Lie, then apologise ---
{
  const s = createState();
  useItemOnHotspot(s, 'foto', 'mbok');
  const next = pick(s, 'teko', 'BOHONG');
  check('lie leads to refusal', next === 'bohong');
  check('lied flag set', s.lied === true);
  check('Mbok Sri refuses while lied to', activateHotspot(s, 'mbok') === 'bohong');
  check('will is refused before the apology', useItemOnHotspot(s, 'surat', 'mbok') === 'mbokSuratAwal');
  const after = pick(s, 'bohong', 'Minta maaf');
  check('apology leads back to the will', after === 'maaf');
  check('apologised flag set', s.apologized === true);
  check('will accepted after apology', useItemOnHotspot(s, 'surat', 'mbok') === 'kunci');
  check('key opens the house after apology', useItemOnHotspot(s, 'kunci', 'rumah') === 'ending');
  check('epilog remembers the lie and the apology', epilogLines(s).join(' ').includes('berbohong'));
}

// --- Guards ---
{
  const s = createState();
  check('unknown hotspot is null', activateHotspot(s, 'langit') === null);
  check('every node has a speaker, text and choices', Object.values(NODES).every(
    (n) => typeof n.speaker === 'string' && typeof n.text === 'string' && Array.isArray(n.choices),
  ));
  check('every choice leads somewhere or closes', Object.values(NODES).every(
    (n) => n.choices.every((c) => c.next === null || NODES[c.next]),
  ));
}

if (failures > 0) {
  console.error(`${failures} test(s) failed`);
  process.exit(1);
}
console.log('all puzzle tests passed');
