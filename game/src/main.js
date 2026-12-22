// DO NOT WAKE THE CAT — game state, interactions, inventory, noise meter,
// hint ladder, autosave and screenshot presets. Keyboard + mouse, offline.

import { fridgeCode, MIRROR_CODE, NOISE, HINTS, gradeFor, dawnClock, scoreFor, OBJECTIVES } from './puzzles.js';
import { roomSVG, ITEM_META } from './render.js';
import { sfx, setMuted, isMuted, startPurr, stopPurr } from './audio.js';

const SAVE_KEY = 'do-not-wake-the-cat-save-v1';
const $ = (sel) => document.querySelector(sel);

function freshState() {
  return {
    fridgeOpen: false, tookFridgeLoot: false,
    kettleFilled: false, kettleHot: false, mirrorFogged: false,
    drawerOpen: false, tookDrawerLoot: false,
    inventory: [], selected: null,
    sardinesServed: false, mouseDangling: false, lureSteps: 0,
    catShift: 0, catAwake: false, keyTaken: false, doorOpen: false, escaped: false,
    noise: 0, peakNoise: 0, woke: false, moves: 0, hintsUsed: 0, hintLevel: {}, dawnMinutes: 0, quietStreak: 0, bestStreak: 0, biscuitFound: false, grandmaStirred: false,
    message: 'Locked in Grandma\'s pantry at 5:47 a.m. The key is under Biscuit. Whatever you do — do not wake the cat.',
  };
}

let state = freshState();
let modal = null; // 'keypad' | 'dial' | 'help' | 'woke' | 'end' | null
let keypadEntry = '';
let dials = [0, 0, 0];

export function stageOf(s) {
  if (s.escaped) return 'escaped';
  if (s.keyTaken) return 'door';
  if (s.catShift >= 3) return 'key';
  if (s.sardinesServed && s.inventory.includes('mouse-on-string')) return 'trade';
  if (s.tookDrawerLoot) return 'prepare';
  if (s.mirrorFogged) return 'drawer';
  if (s.tookFridgeLoot) return 'kettle';
  return 'fridge';
}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) state = { ...freshState(), ...JSON.parse(raw) };
  } catch { /* start fresh */ }
}

function say(message) { state.message = message; }
function tick(minutes = 1, quiet = true) {
  state.moves += 1; state.dawnMinutes += minutes;
  if (quiet) { state.quietStreak += 1; state.bestStreak = Math.max(state.bestStreak, state.quietStreak); }
  if (state.dawnMinutes >= 30 && !state.grandmaStirred && !state.escaped) {
    state.grandmaStirred = true;
    state.message = 'Upstairs, a floorboard creaks — Grandma is stirring! Dawn is close. Hurry, quietly.';
  }
}
function addNoise(amount, why) {
  if (amount <= 0) return;
  state.quietStreak = 0;
  state.noise = Math.min(NOISE.wakeAt, state.noise + amount);
  state.peakNoise = Math.max(state.peakNoise, state.noise);
  if (state.noise >= NOISE.wakeAt && !state.escaped) {
    state.catAwake = true; state.woke = true; modal = 'woke';
    stopPurr(); sfx.mew();
    say('BISCUIT IS AWAKE. He stares at you. Grandma\'s floorboards creak upstairs…');
  } else if (amount >= 10) {
    sfx.stir();
    say(`${why} Biscuit's ear twitches. Noise ${state.noise}/100.`);
  }
}
function give(...items) {
  for (const item of items) if (!state.inventory.includes(item)) state.inventory.push(item);
}
function take(item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

// ---- interactions -------------------------------------------------------
const actions = {
  jars() {
    sfx.click();
    say('Jam jars, left to right: BERRY 340g, PLUM 180g, APRICOT 520g, FIG 260g. Grandma\'s note says lightest first, first numbers.');
  },
  note() { sfx.click(); say('“Fridge code, dear — jars lightest first, first numbers!” — Grandma. She hides codes the way she hides biscuits: in plain sight.'); },
  fridge() {
    if (!state.fridgeOpen) { modal = 'keypad'; keypadEntry = ''; sfx.click(); render(); return; }
    if (!state.tookFridgeLoot) {
      state.tookFridgeLoot = true; give('sardine-tin', 'spoon'); sfx.pickup();
      say('Lock I open! You take a SARDINE TIN and a SPOON. The pickles stay. Nobody trades a key for pickles.');
    } else say('The fridge hums. Pickles, jam, and one suspicious yoghurt.');
  },
  pans() {
    state.moves += 1; addNoise(NOISE.bangPans, 'CLANG! The pans ring like church bells.');
    if (!state.catAwake) say(`CLANG! Why would you touch the noisy pans?! Noise ${state.noise}/100.`);
  },
  sink() {
    if (state.kettleFilled) { say('The kettle is already full. The stove is waiting.'); return; }
    state.kettleFilled = true; sfx.pour();
    say('You fill the kettle at the sink, quietly. Now heat it on the stove.');
  },
  kettle() {
    if (!state.kettleFilled) { say('The kettle is empty. Fill it at the sink first.'); return; }
    if (state.kettleHot) { say('Steam curls from the spout toward the mirror…'); return; }
    state.kettleHot = true; sfx.kettle();
    say('The kettle heats… steam rises… the mirror begins to fog!');
    setTimeout(() => {
      if (!state.mirrorFogged) {
        state.mirrorFogged = true;
        addNoise(NOISE.kettleWhistle, 'The kettle gives a tiny whistle.');
        say('The mirror fogs — and finger-writing appears in the steam: 2 · 7 · 4. Three dials, somewhere in this room…');
        save(); render();
      }
    }, 1400);
  },
  mirror() {
    sfx.click();
    say(state.mirrorFogged
      ? 'In the steam, in Grandma\'s fingertip handwriting: 2 · 7 · 4 — and a tiny mouse doodle.'
      : 'A clean mirror. You look like someone locked in a pantry at dawn. Steam would show what fingers wrote here.');
  },
  drawer() {
    if (!state.drawerOpen) { modal = 'dial'; sfx.click(); render(); return; }
    if (!state.tookDrawerLoot) {
      state.tookDrawerLoot = true; give('string', 'catnip-mouse'); sfx.pickup();
      say('Lock II open! You take a ball of STRING and a CATNIP MOUSE. Biscuit dreams on, unaware.');
    } else say('Crumbs and a button. The drawer has given all it can.');
  },
  bowl() {
    if (state.sardinesServed) { say('The sardines glisten in Biscuit\'s bowl. His nose is already twitching.'); return; }
    if (state.inventory.includes('open-sardines')) {
      take('open-sardines'); state.sardinesServed = true; sfx.pickup();
      say('Sardines served in Biscuit\'s bowl. One ear rotates toward the smell like a satellite dish. Now the mouse…');
    } else if (state.inventory.includes('sardine-tin')) {
      say('A sealed tin will not tempt him. Open it first — something in your inventory can lever it.');
    } else say('Biscuit\'s empty bowl. A cat this size does not move for free. He moves for lunch.');
  },
  cat() {
    if (state.catShift >= 3) { say('Biscuit has shuffled onto the warm spot by his bowl, purring at the sardines.'); return; }
    if (state.sardinesServed && state.inventory.includes('mouse-on-string')) {
      state.mouseDangling = true; modal = 'trade'; sfx.click(); render(); return;
    }
    state.moves += 1; addNoise(NOISE.pokeCat, 'You poke Biscuit. He opens one eye of pure judgement.');
    if (!state.catAwake) say(`You poke Biscuit. One eye opens, judges your whole life, closes. Noise ${state.noise}/100. Trade, don't poke.`);
  },
  key() {
    if (state.catShift < 3) {
      state.moves += 1; addNoise(NOISE.pokeCat, 'You reach under Biscuit. A paw the size of a muffin lands on your wrist.');
      if (!state.catAwake) say(`The golden key is right there, under a warm paw. Reaching for it is a noise crime. Noise ${state.noise}/100.`);
      return;
    }
    if (!state.keyTaken) {
      state.keyTaken = true; give('pantry-key'); sfx.pickup();
      say('You lift the PANTRY KEY from the rug. Warm, slightly furry, and finally yours. Lock III awaits!');
    }
  },
  door() {
    if (state.escaped) return;
    if (!state.keyTaken) {
      sfx.denied();
      say('Lock III: a serious padlock on the pantry door. Its key is asleep under Biscuit. Sunrise is coming — trade, don\'t wake him.');
      return;
    }
    state.doorOpen = true; state.escaped = true; modal = 'end'; sfx.lockOpen(); sfx.chime(); stopPurr();
    const { grade, line } = gradeFor(state.peakNoise, state.woke);
    say(`The key turns. Dawn light spills in. You slip out — grade: ${grade}. ${line}`);
  },
  biscuitTin() {
    if (state.biscuitFound) { say('The biscuit tin is empty. You ate the evidence.'); return; }
    state.biscuitFound = true; give('biscuit'); sfx.pickup();
    say('Hidden behind the flour: Grandma\'s emergency biscuit. +120 score. Eat it on the way out — silently.');
  },
  window() { sfx.click(); say('Dawn is painting the sky apricot — 520 grams of it. Grandma will be down for tea soon. Hurry, quietly.'); },
};

function useItem(item) {
  sfx.click();
  if (state.selected && state.selected !== item) {
    const pair = [state.selected, item].sort().join('+');
    if (pair === 'sardine-tin+spoon') {
      take('sardine-tin'); give('open-sardines'); state.selected = null; sfx.tinOpen();
      say('The spoon levers the tin open with a soft pop. OPEN SARDINES — Biscuit\'s favourite perfume. Serve them in his bowl.');
      return;
    }
    if (pair === 'catnip-mouse+string') {
      take('string'); take('catnip-mouse'); give('mouse-on-string'); state.selected = null; sfx.pickup();
      say('You tie the catnip mouse to the string. A fishing lure for a cat king. Serve the sardines, then dangle it — gently.');
      return;
    }
    say('Those two do not combine. Think: open the tin, tie the mouse.');
    state.selected = null; return;
  }
  state.selected = state.selected === item ? null : item;
  const meta = ITEM_META[item];
  say(state.selected ? `${meta.name} selected. ${meta.blurb} Click another item to combine, or click the room to use it.` : `${meta.name} put away.`);
}

// ---- modals -------------------------------------------------------------
function keypadPress(digit) {
  sfx.keypad();
  if (digit === 'C') keypadEntry = '';
  else if (keypadEntry.length < 4) keypadEntry += digit;
  if (keypadEntry.length === 4) {
    if (keypadEntry === fridgeCode()) {
      state.fridgeOpen = true; modal = null; sfx.lockOpen();
      say('1-2-3-5 — clunk! Lock I, the fridge, swings open. Something fishy glints inside. Click the fridge to take it.');
    } else {
      state.moves += 1; keypadEntry = '';
      addNoise(NOISE.wrongKeypad, 'BEEP-BEEP! Wrong code, and the fridge beeps at full Grandma volume.');
      if (!state.catAwake) say(`BEEP-BEEP! Wrong code. The fridge announces your failure to the whole house. Noise ${state.noise}/100.`);
      if (state.catAwake) modal = 'woke';
    }
  }
  save(); render();
}

function dialPress(index, delta) {
  sfx.click();
  dials[index] = (dials[index] + delta + 10) % 10;
  render();
}
function dialOpen() {
  if (dials.join('') === MIRROR_CODE) {
    state.drawerOpen = true; modal = null; sfx.lockOpen();
    say('2-7-4 — the dials align and Lock II, the drawer, slides open. String and a catnip mouse inside. Click the drawer to take them.');
  } else {
    state.moves += 1;
    addNoise(NOISE.wrongDial, 'The drawer rattles and refuses. Biscuit\'s tail thumps once.');
    if (!state.catAwake) say(`Rattle. Wrong dials. Biscuit's tail thumps the rug. Noise ${state.noise}/100. The mirror knows the numbers.`);
    if (state.catAwake) modal = 'woke';
  }
  save(); render();
}

function tradeChoice(gentle) {
  if (gentle === 'wait') {
    tick(3); state.noise = Math.max(0, state.noise - 18); sfx.click();
    say(`You freeze and wait for the purr to deepen. Noise settles to ${state.noise}/100 — but dawn creeps to ${dawnClock(state.dawnMinutes)}.`);
    save(); render(); return;
  }
  if (!gentle) {
    state.moves += 1; state.lureSteps = 0;
    addNoise(NOISE.shakeMouse, 'You SHAKE the mouse like a maraca. Biscuit sits up!');
    if (!state.catAwake) say(`You shake the mouse like a maraca. Biscuit sits up, offended, then flops back onto the key. Noise ${state.noise}/100. Gently!`);
    if (state.catAwake) modal = 'woke';
    save(); render(); return;
  }
  state.lureSteps += 1; state.catShift = state.lureSteps; sfx.mew();
  if (state.lureSteps === 1) say('You dangle the mouse, barely moving. One paw reaches out in his sleep… Biscuit shuffles an inch off the key.');
  if (state.lureSteps === 2) say('The catnip mouse sways. Biscuit rolls toward the sardine smell, half the key uncovered. One more gentle dangle…');
  if (state.lureSteps >= 3) {
    modal = null; state.mouseDangling = true;
    say('Biscuit shuffles fully off the key and settles by his bowl, purring at the sardines. THE KEY IS FREE — click it!');
  }
  save(); render();
}

function hint() {
  const stage = stageOf(state);
  const ladder = HINTS[stage] || HINTS.fridge;
  const level = Math.min(state.hintLevel[stage] || 0, ladder.length - 1);
  state.hintLevel[stage] = level + 1;
  state.hintsUsed += 1;
  sfx.click();
  say(`Hint ${level + 1}/${ladder.length}: ${ladder[level]}`);
  save(); render();
}

// ---- rendering ----------------------------------------------------------
const HOTSPOTS = [
  ['jars', 'Jam jars on the shelf', 3, 8, 29, 24],
  ['note', 'Grandma\'s note', 5, 31, 26, 10],
  ['fridge', 'Fridge, Lock I keypad', 4, 40, 20, 51],
  ['pans', 'Noisy pans', 28, 20, 10, 22],
  ['mirror', 'Mirror', 46, 24, 14, 27],
  ['kettle', 'Kettle on the stove', 29, 44, 12, 20],
  ['sink', 'Sink', 47, 55, 13, 10],
  ['drawer', 'Dial drawer, Lock II', 40, 70, 20, 17],
  ['bowl', 'Biscuit\'s bowl', 43, 86, 10, 12],
  ['key', 'Golden key under the cat', 50, 85, 11, 10],
  ['cat', 'Biscuit the cat', 56, 68, 30, 28],
  ['door', 'Pantry door, Lock III', 85, 22, 13, 70],
  ['window', 'Window at dawn', 64, 6, 18, 33],
  ['biscuitTin', 'Flour sack — something hidden?', 24, 62, 7, 14],
];

function noiseLabel() {
  if (state.noise < 25) return 'Biscuit: fast asleep 😴';
  if (state.noise < 55) return 'Biscuit: ear twitching 👂';
  if (state.noise < 85) return 'Biscuit: stirring… ⚠️';
  return 'Biscuit: ABOUT TO WAKE! 🚨';
}

function modalHTML() {
  if (!modal) return '';
  if (modal === 'keypad') return `<div class="modal-back"><div class="modal" role="dialog" aria-label="Fridge keypad, Lock I">
    <h2>🔒 LOCK I — Fridge keypad</h2>
    <p>Four digits. Grandma's note and the jam jars know them.</p>
    <div class="code-display">${(keypadEntry + '____').slice(0, 4).split('').join(' ')}</div>
    <div class="keypad">${[1,2,3,4,5,6,7,8,9,'C',0].map((d) =>
      `<button data-keypad="${d}">${d}</button>`).join('')}<button data-close>✕</button></div>
    <p class="small">Type 0–9 on your keyboard, Esc to step back. A wrong code beeps — loudly.</p></div></div>`;
  if (modal === 'dial') return `<div class="modal-back"><div class="modal" role="dialog" aria-label="Drawer dials, Lock II">
    <h2>🔒 LOCK II — Drawer dials</h2>
    <p>Three dials. ${state.mirrorFogged ? 'The mirror wrote the numbers in steam.' : 'You have not seen the numbers yet. Something steamy might reveal them.'}</p>
    <div class="dials">${dials.map((d, i) => `<div class="dial">
      <button data-dial="${i}:1" aria-label="Dial ${i + 1} up">＋</button>
      <div class="dial-num">${d}</div>
      <button data-dial="${i}:-1" aria-label="Dial ${i + 1} down">－</button></div>`).join('')}</div>
    <button class="big" data-dial-open>OPEN DRAWER</button>
    <button data-close>Step back</button></div></div>`;
  if (modal === 'trade') return `<div class="modal-back"><div class="modal" role="dialog" aria-label="Trade with Biscuit">
    <h2>🐱 The trade — ${state.lureSteps}/3 gentle dangles</h2>
    <p>Sardines in the bowl, catnip mouse on a string, one enormous cat on your key.
       Dangle it gently and he shuffles off. Shake it and the noise meter pays.</p>
    <div class="trade-progress">${[0,1,2].map((i) => `<span class="${i < state.lureSteps ? 'done' : ''}">🐾</span>`).join('')}</div>
    <button class="big" data-trade="gentle">🎣 DANGLE GENTLY</button>
    <button class="danger" data-trade="shake">🪇 SHAKE IT HARD</button>
    <button data-trade="wait">😴 WAIT FOR THE PURR (−18 noise, +3 min)</button>
    <button data-close>Step back</button></div></div>`;
  if (modal === 'woke') return `<div class="modal-back"><div class="modal" role="dialog" aria-label="Biscuit woke up">
    <h2>🚨 BISCUIT IS AWAKE!</h2>
    <p>He sits up, stares through your soul, and yowls at the ceiling. Upstairs, Grandma's floorboards creak…
       then stop. Biscuit, bribed by the smell of sardines, flops back down. The noise meter settles — your progress is kept.</p>
    <button class="big" data-woke-ok>Shhh… keep going (noise back to 40)</button></div></div>`;
  if (modal === 'end') {
    const { grade, line } = gradeFor(state.peakNoise, state.woke);
    return `<div class="modal-back"><div class="modal end" role="dialog" aria-label="You escaped">
    <h2>🌅 YOU ESCAPED!</h2>
    <div class="grade">${grade}</div>
    <p>${line}</p>
    <p class="small">⭐ SCORE ${scoreFor(state)} · peak noise ${state.peakNoise}/100 · escaped ${dawnClock(state.dawnMinutes)} · moves ${state.moves} · best quiet streak ${state.bestStreak} · hints ${state.hintsUsed}${state.biscuitFound ? ' · 🍪 biscuit found' : ''}</p>
    <button class="big" data-restart>↻ Play again — quieter this time</button></div></div>`;
  }
  if (modal === 'help') return `<div class="modal-back"><div class="modal" role="dialog" aria-label="How to play">
    <h2>🐱 How to play</h2>
    <p>You are locked in Grandma's pantry before sunrise. Three locks stand between you and the dawn —
       and the pantry key is asleep under Biscuit, the largest cat in the county.</p>
    <ul>
      <li><b>Click</b> anything in the room to examine or use it. Tab + Enter works too.</li>
      <li><b>Inventory:</b> click an item to select it, click a second item to combine them.</li>
      <li><b>Noise meter:</b> rough actions wake Biscuit. A full meter wakes him for real (soft reset, progress kept).</li>
      <li><b>Hints</b> come in three levels per puzzle (H). <b>M</b> mutes. Progress autosaves.</li>
      <li>Every clue is in this one room, hidden in plain sight. Read labels. Steam reveals secrets.</li>
    </ul>
    <button class="big" data-close>Back to the pantry</button></div></div>`;
  return '';
}

function render() {
  $('#room').innerHTML = roomSVG(state);
  $('#hotspots').innerHTML = HOTSPOTS.map(([id, label, x, y, w, h]) =>
    `<button class="hotspot" data-action="${id}" aria-label="${label}" title="${label}"
       style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('');
  $('#message').textContent = state.message;
  const obj = document.querySelector('#objective');
  if (obj) obj.textContent = `${OBJECTIVES[stageOf(state)]}  ·  🌅 ${dawnClock(state.dawnMinutes)} (Grandma 6:30)  ·  🤫 quiet streak ${state.quietStreak}  ·  ⭐ ${scoreFor(state)}`;
  $('#noise-fill').style.width = `${state.noise}%`;
  $('#noise-fill').className = state.noise < 55 ? 'ok' : state.noise < 85 ? 'warn' : 'bad';
  $('#noise-label').textContent = `${noiseLabel()} · noise ${state.noise}/100`;
  const locks = [state.fridgeOpen, state.drawerOpen, state.doorOpen];
  $('#locks').innerHTML = locks.map((done, i) =>
    `<span class="lock-chip ${done ? 'done' : ''}">${done ? '✓' : '🔒'} LOCK ${['I', 'II', 'III'][i]}</span>`).join('');
  $('#inventory').innerHTML = state.inventory.length
    ? state.inventory.map((item) => {
        const meta = ITEM_META[item];
        return `<button class="item ${state.selected === item ? 'selected' : ''}" data-item="${item}"
          aria-label="${meta.name}. ${meta.blurb}" title="${meta.blurb}">
          <span class="item-icon">${meta.icon}</span><span>${meta.name}</span></button>`;
      }).join('')
    : '<span class="empty-inv">Inventory empty — the room is full of answers.</span>';
  $('#modal-root').innerHTML = modalHTML();
  bind();
}

function bind() {
  document.querySelectorAll('[data-action]').forEach((el) =>
    el.addEventListener('click', () => { startPurr(); const before = state.message; actions[el.dataset.action](); if (!state.escaped) tick(1, state.noise < 55); if (state.grandmaStirred && state.message === before) {} save(); render(); }));
  document.querySelectorAll('[data-item]').forEach((el) =>
    el.addEventListener('click', () => { useItem(el.dataset.item); save(); render(); }));
  document.querySelectorAll('[data-keypad]').forEach((el) =>
    el.addEventListener('click', () => keypadPress(el.dataset.keypad)));
  document.querySelectorAll('[data-dial]').forEach((el) =>
    el.addEventListener('click', () => { const [i, d] = el.dataset.dial.split(':'); dialPress(+i, +d); }));
  document.querySelector('[data-dial-open]')?.addEventListener('click', dialOpen);
  document.querySelectorAll('[data-trade]').forEach((el) =>
    el.addEventListener('click', () => tradeChoice(el.dataset.trade === 'wait' ? 'wait' : el.dataset.trade === 'gentle')));
  document.querySelector('[data-woke-ok]')?.addEventListener('click', () => {
    state.noise = 40; state.catAwake = false; modal = null;
    say('Biscuit flops back onto the rug with a sigh like a dropped sandbag. Noise 40/100. Quietly now.');
    save(); render();
  });
  document.querySelector('[data-restart]')?.addEventListener('click', restart);
  document.querySelectorAll('[data-close]').forEach((el) =>
    el.addEventListener('click', () => { modal = null; render(); }));
}

function restart() {
  state = freshState(); modal = null; keypadEntry = ''; dials = [0, 0, 0];
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  save(); render();
}

// Screenshot presets: real renders of this same code in four honest states
// (cover / mirror+dials / the trade / sunrise ending), like a title screen.
function applyShot(name) {
  state = freshState();
  if (name === 'cover') {
    Object.assign(state, {
      fridgeOpen: true, tookFridgeLoot: true, kettleFilled: true, kettleHot: false,
      mirrorFogged: false, drawerOpen: true, tookDrawerLoot: true,
      inventory: ['spoon', 'mouse-on-string'], sardinesServed: true,
      mouseDangling: true, lureSteps: 2, catShift: 2,
      noise: 18, peakNoise: 18, moves: 16, dawnMinutes: 21, quietStreak: 6, bestStreak: 6,
      message: 'Two gentle dangles. Biscuit shuffles toward the sardines — half the golden key is uncovered. One more… quietly!',
    });
  } else if (name === 'mirror') {
    Object.assign(state, {
      fridgeOpen: true, tookFridgeLoot: true, kettleFilled: true, kettleHot: true,
      mirrorFogged: true, inventory: ['sardine-tin', 'spoon'], noise: 6, peakNoise: 6,
      message: 'Steam fogs the mirror and Grandma\'s fingertip writing appears: 2 · 7 · 4. Lock II has three dials…',
    });
    dials = [2, 7, 4]; modal = 'dial';
  } else if (name === 'trade') {
    Object.assign(state, {
      fridgeOpen: true, tookFridgeLoot: true, kettleFilled: true, kettleHot: true,
      mirrorFogged: true, drawerOpen: true, tookDrawerLoot: true,
      inventory: ['spoon', 'mouse-on-string'], sardinesServed: true,
      mouseDangling: true, lureSteps: 2, catShift: 2, noise: 22, peakNoise: 22,
      message: 'Two gentle dangles. Biscuit has shuffled toward the sardines — half the golden key is uncovered. One more…',
    });
  } else if (name === 'end') {
    Object.assign(state, {
      fridgeOpen: true, tookFridgeLoot: true, kettleFilled: true, kettleHot: true,
      mirrorFogged: true, drawerOpen: true, tookDrawerLoot: true,
      inventory: ['spoon', 'mouse-on-string', 'pantry-key'], sardinesServed: true,
      mouseDangling: true, lureSteps: 3, catShift: 3, keyTaken: true,
      doorOpen: true, escaped: true, noise: 12, peakNoise: 18, moves: 21, dawnMinutes: 26, bestStreak: 9, biscuitFound: true,
      message: 'The key turns. Dawn light spills in. You slip out — grade: SILENT. Not one whisker moved.',
    });
    modal = 'end';
  }
}

function init() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) applyShot(shot); else load();
  $('#hint-btn').addEventListener('click', hint);
  $('#help-btn').addEventListener('click', () => { modal = 'help'; render(); });
  $('#restart-btn').addEventListener('click', restart);
  $('#sound-btn').addEventListener('click', (e) => {
    setMuted(!isMuted());
    e.currentTarget.textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
    if (!isMuted()) startPurr();
  });
  document.addEventListener('keydown', (e) => {
    if (modal === 'keypad' && /^[0-9]$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Escape' && modal && modal !== 'end' && modal !== 'woke') { modal = null; render(); }
    else if (e.key.toLowerCase() === 'h' && !modal) hint();
    else if (e.key.toLowerCase() === 'm') $('#sound-btn').click();
  });
  // Quiet rooms settle: noise ebbs while Biscuit dreams.
  setInterval(() => {
    if (!state.escaped && !state.catAwake && state.noise > 0 && !shot) {
      state.noise = Math.max(0, state.noise - 1); save(); render();
    }
  }, 9000);
  render();
}

init();
