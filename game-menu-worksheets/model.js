// A tiny model of the Lantern Hollow menu rules (reference card, rules 1 to 11).
// Run with: node model.js   It prints the answer to every prediction and run log
// in the worksheets, so the worksheets and the answer key can be checked against it.
const MAIN = ['Continue', 'New Game', 'Load Game', 'Settings', 'Quit'];
const S = {
  mossy: { area: 'Mossy Bridge', time: '1:15', date: '2026-12-02' },
  mill: { area: 'Old Mill', time: '3:42', date: '2026-12-05' },
  marsh: { area: 'Firefly Marsh', time: '6:08', date: '2026-12-08' },
};
const SETUP = { A: [S.mossy, S.mill, null], B: [S.mossy, S.mill, S.marsh], C: [null, null, null] };

function start(setup, build = 1, music = 7) {
  return { screen: 'title', hi: 0, slots: SETUP[setup].slice(), music, subs: 'Off', msg: null, area: null, slot: null, build };
}
const greyed = (st, i) => st.screen === 'main' && i === 0 && st.slots.every(s => !s);
const options = st => ({ main: MAIN, load: ['Slot 1', 'Slot 2', 'Slot 3'], choose: ['Slot 1', 'Slot 2', 'Slot 3'], confirm: ['Yes', 'No'], warn: ['Yes', 'No'], settings: ['Music', 'Subtitles'] }[st.screen] || []);
function firstOpen(st) { let i = 0; while (greyed(st, i)) i++; return i; }
function move(st, d) { // rule 3: one step, stop at the ends, skip greyed
  const n = options(st).length; let i = st.hi + d;
  while (i >= 0 && i < n && greyed(st, i)) i += d;
  if (i >= 0 && i < n) st.hi = i;
}
function newest(st, oldest) {
  const full = st.slots.map((s, i) => [s, i]).filter(x => x[0]);
  full.sort((a, b) => a[0].date.localeCompare(b[0].date));
  return (oldest ? full[0] : full[full.length - 1])[1];
}
function play(st, i, area) { st.screen = 'game'; st.area = area; st.slot = i; }

function press(st, b) {
  st.msg = null;
  const sc = st.screen;
  if (sc === 'title') { if (b === 'A') { st.screen = 'main'; st.hi = firstOpen(st); } return; }
  if (sc === 'game' || sc === 'closed') return;
  if (b === 'Up') return move(st, -1);
  if (b === 'Down') return move(st, 1);
  if (sc === 'settings' && (b === 'Left' || b === 'Right')) {
    if (st.hi === 0) st.music = Math.max(0, Math.min(10, st.music + (b === 'Right' ? 1 : -1)));
    else st.subs = st.subs === 'On' ? 'Off' : 'On';
    return;
  }
  if (b === 'B') {
    if (sc === 'load') { if (st.build === 5) { st.screen = 'title'; st.hi = 0; } else { st.screen = 'main'; st.hi = 2; } }
    if (sc === 'settings') { st.screen = 'main'; st.hi = 3; }
    if (sc === 'choose') { st.screen = 'main'; st.hi = 1; }
    if (sc === 'confirm') { st.screen = 'load'; st.hi = st.slot; }
    if (sc === 'warn') { st.screen = 'choose'; st.hi = st.slot; }
    return;
  }
  if (b !== 'A') return;
  if (sc === 'main') {
    const o = MAIN[st.hi];
    if (o === 'Continue') { const i = newest(st, st.build === 2); play(st, i, st.slots[i].area); }
    if (o === 'Load Game') { st.screen = 'load'; st.hi = 0; }
    if (o === 'Settings') { st.screen = 'settings'; st.hi = 0; }
    if (o === 'Quit') st.screen = 'closed';
    if (o === 'New Game') {
      const e = st.slots.findIndex(s => !s);
      if (e >= 0) play(st, e, 'Wakeful Glade'); else { st.screen = 'choose'; st.hi = 0; }
    }
    return;
  }
  if (sc === 'load') {
    if (st.slots[st.hi]) { st.slot = st.hi; st.screen = 'confirm'; st.hi = st.build === 4 ? 0 : 1; }
    else st.msg = 'No save data';
    return;
  }
  if (sc === 'confirm') { if (st.hi === 0) play(st, st.slot, st.slots[st.slot].area); else { st.screen = 'load'; st.hi = st.slot; } return; }
  if (sc === 'choose') { st.slot = st.hi; st.screen = 'warn'; st.hi = 1; return; }
  if (sc === 'warn') { if (st.hi === 0) { st.slots[st.slot] = null; play(st, st.slot, 'Wakeful Glade'); } else { st.screen = 'choose'; st.hi = st.slot; } return; }
}
function restart(st) { st.screen = 'title'; st.hi = 0; if (st.build === 6) st.music = 10; }

const NAMES = { title: 'Title screen', main: 'Main menu', load: 'Load Game', confirm: '"Load this save?" box', choose: 'Choose a slot', warn: 'Delete warning', settings: 'Settings', game: 'Game', closed: 'Game closed' };
function slotText(st, i) {
  const s = st.slots[i]; if (!s) return 'Empty';
  const time = st.build === 3 && i === 1 && st.slots[2] ? st.slots[2].time : s.time;
  const [y, m, d] = s.date.split('-'); return `${s.area}, ${time}, ${d}/${m}/${y}`;
}
function show(st) {
  const o = options(st);
  let out = NAMES[st.screen];
  if (st.screen === 'game') return `${out} starts in ${st.area} (Slot ${st.slot + 1})`;
  if (o.length) out += ` | highlight: ${o[st.hi]}`;
  if (st.screen === 'main' && greyed({ ...st, screen: 'main' }, 0)) out += ' | Continue greyed';
  if (st.screen === 'settings') out += ` | Music ${st.music}, Subtitles ${st.subs}`;
  if (st.screen === 'warn') out += ` | "This will delete the save in Slot ${st.slot + 1}"`;
  if (st.msg) out += ` | message: ${st.msg}`;
  return out;
}
// "A, Down x2, A" -> presses
function run(setup, seq, build = 1) {
  const st = start(setup, build);
  for (const part of seq.split(',').map(s => s.trim()).filter(Boolean)) {
    const [b, x] = part.split(' x'); for (let k = 0; k < (+x || 1); k++) press(st, b);
  }
  return st;
}
function steps(label, setup, list, build = 1) {
  console.log(`\n${label} (setup ${setup}, build ${build})`);
  const st = start(setup, build);
  list.forEach((s, n) => {
    if (s === 'RESTART') restart(st);
    else if (s.startsWith('LOOK')) { /* look at: no change */ }
    else { const [b, x] = s.split(' x'); for (let k = 0; k < (+x || 1); k++) press(st, b); }
    let extra = '';
    if (st.screen === 'load') extra = ' | ' + [0, 1, 2].map(i => `S${i + 1}: ${slotText(st, i)}`).join('; ');
    console.log(`  ${n + 1}. ${s.padEnd(10)} -> ${show(st)}${extra}`);
  });
}

console.log('EXERCISE 4: each row starts on the title screen');
[
  ['C', 'A'],
  ['A', 'A, Down x6'],
  ['A', 'A, A'],
  ['A', 'A, Down x2, A'],
  ['A', 'A, Down x2, A, Down x2, A'],
  ['A', 'A, Down x2, A, A'],
  ['A', 'A, Down x2, A, A, A'],
  ['A', 'A, Down x2, A, A, Up, A'],
  ['A', 'A, Down x2, A, B'],
  ['A', 'A, Down x3, A, Left x9'],
].forEach(([s, q], i) => console.log(`  ${i + 1}. [${s}] ${q.padEnd(28)} -> ${show(run(s, q))}`));

steps('EX2 model answer: load Slot 2', 'A', ['A', 'Down x2', 'A', 'Down', 'A', 'Up', 'A']);
steps('EX2 shortcut via Continue', 'A', ['A', 'A']);
steps('EX3 card order: music 7 -> 5, back', 'A', ['A', 'Down x3', 'A', 'Left x2', 'LOOK music', 'B', 'LOOK']);
steps('EX3 wrong card: Right x2', 'A', ['A', 'Down x3', 'A', 'Right x2']);
steps('EX3 if setup C (no saves)', 'C', ['A', 'Down x3', 'A']);
steps('EX5 back out of overwriting Slot 2', 'B', ['A', 'Down', 'A', 'Down', 'A', 'A', 'B', 'Down', 'A']);
['1', '3'].forEach(b => steps(`EX6 run A, build ${b}`, 'B', ['A', 'Down x2', 'A', 'LOOK 1', 'LOOK 2', 'LOOK 3'], +b));
['1', '5'].forEach(b => steps(`EX6 run B, build ${b}`, 'A', ['A', 'Down x2', 'A', 'B', 'Down', 'A', 'LOOK music'], +b));
steps('Build 4 confirm', 'A', ['A', 'Down x2', 'A', 'A'], 4);
steps('Build 6 restart', 'A', ['A', 'Down x3', 'A', 'Left x2', 'B', 'Down', 'A', 'RESTART', 'A', 'Down x3', 'A'], 6);
