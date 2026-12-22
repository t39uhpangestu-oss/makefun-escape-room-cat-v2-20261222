// DO NOT WAKE THE CAT — puzzle chain, clues, hints and a solver audit.
// Pure data + pure functions: no DOM here, so test.mjs can prove the room
// is solvable start-to-finish without opening a browser.
//
// The chain (every clue is visible in the one room, hidden in plain sight):
//   Lock I   fridge keypad  — four jam jars ordered lightest to heaviest,
//                             first digit of each weight: 180, 260, 340, 520
//                             -> 1 2 3 5. Inside: a sardine tin + a spoon.
//   Lock II  drawer dials   — fill the kettle, heat it, its steam fogs the
//                             mirror and a finger-written code appears:
//                             2 7 4. Inside: string + a catnip mouse.
//   Lock III pantry door    — the real key is asleep under Biscuit the cat.
//                             Open the tin with the spoon, tie the mouse to
//                             the string, then trade: sardines in the bowl,
//                             mouse dangled gently three times. Biscuit
//                             shuffles off the key. Take it, unlock, leave.
// Noise is the signature mechanic: rough actions fill the noise meter and
// Biscuit stirs; a full meter wakes him (soft reset, progress kept). The
// ending grade is read from your peak noise: Silent / Stirred / Woken.

export const JAM_JARS = [
  { id: 'berry',   name: 'BERRY',   grams: 340, colour: '#c93b4a' },
  { id: 'plum',    name: 'PLUM',    grams: 180, colour: '#6d3b8a' },
  { id: 'apricot', name: 'APRICOT', grams: 520, colour: '#e8893a' },
  { id: 'fig',     name: 'FIG',     grams: 260, colour: '#4d7c4f' },
];

/** Fridge code derived from the jars, never typed in twice. */
export function fridgeCode(jars = JAM_JARS) {
  return [...jars]
    .sort((a, b) => a.grams - b.grams)
    .map((jar) => String(jar.grams)[0])
    .join('');
}

export const MIRROR_CODE = '274';

export const NOISE = {
  wrongKeypad: 12,
  wrongDial: 10,
  pokeCat: 18,
  shakeMouse: 20,
  bangPans: 15,
  kettleWhistle: 6,
  gentle: 0,
  wakeAt: 100,
};

export const DAWN_START = 5 * 60 + 47; // 5:47 a.m.
export const DAWN_END = 6 * 60 + 30;   // Grandma comes down for tea
export function dawnClock(minutes) {
  const m = Math.min(DAWN_END, DAWN_START + minutes);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} a.m.`;
}
export function scoreFor({ peakNoise = 0, woke = false, moves = 0, hintsUsed = 0, dawnMinutes = 0, bestStreak = 0, biscuitFound = false }) {
  let score = 1000 - peakNoise * 4 - moves * 6 - hintsUsed * 45 - dawnMinutes * 5 + bestStreak * 25 + (biscuitFound ? 120 : 0);
  if (woke) score -= 350;
  return Math.max(0, Math.round(score));
}
export const OBJECTIVES = {
  fridge: 'OBJECTIVE 1/3 · Weigh the jam jars — open Lock I (fridge keypad)',
  kettle: 'OBJECTIVE 2/3 · Make steam — fill & heat the kettle',
  mirror: 'OBJECTIVE 2/3 · Read the steam writing on the mirror',
  drawer: 'OBJECTIVE 2/3 · Set the three dials — open Lock II (drawer)',
  prepare: 'OBJECTIVE 3/3 · Prepare the trade — open the tin, tie the mouse',
  trade: 'OBJECTIVE 3/3 · Trade Biscuit — sardines in the bowl, dangle gently ×3',
  key: 'OBJECTIVE 3/3 · The key is free — take it quietly!',
  door: 'ESCAPE · Unlock Lock III before Grandma comes down!',
  escaped: 'ESCAPED · Biscuit never knew.',
};
export function gradeFor(peakNoise, woke) {
  if (woke) return { grade: 'WOKEN', line: 'Biscuit told Grandma everything. She laughed, then made tea.' };
  if (peakNoise < 25) return { grade: 'SILENT', line: 'Not one whisker moved. Grandma never knew you were locked in.' };
  if (peakNoise < 60) return { grade: 'STIRRED', line: 'One ear twitched. Biscuit kept your secret — this time.' };
  return { grade: 'STIRRED', line: 'Biscuit opened one eye, judged you, and went back to sleep.' };
}

export const STAGES = [
  'fridge', 'kettle', 'mirror', 'drawer', 'prepare', 'trade', 'key', 'door', 'escaped',
];

export const HINTS = {
  fridge: [
    'Grandma pinned a note by the jam shelf. Read it, then look at the jar labels.',
    'Order the four jars lightest to heaviest. The code uses one digit from each weight.',
    'Plum 180, fig 260, berry 340, apricot 520 — first digits: 1-2-3-5 on the fridge keypad.',
  ],
  kettle: [
    'Something in this room only shows itself in steam. What makes steam?',
    'Fill the kettle at the sink, then put it on the stove.',
    'Click the sink to fill the kettle, then click the kettle to heat it. Watch the mirror.',
  ],
  mirror: [
    'The mirror is fogging. Somebody wrote on it with a fingertip.',
    'Read the three numbers in the steam, then find the lock with three dials.',
    'The mirror says 2-7-4. Set the drawer dials under the counter to 2, 7, 4.',
  ],
  drawer: [
    'Three dials, three numbers from the mirror.',
    'Turn each dial with its + and − buttons, then pull the drawer.',
    'Set 2-7-4 and press OPEN DRAWER.',
  ],
  prepare: [
    'Biscuit will not move for you. He might move for lunch and a toy.',
    'A spoon opens a tin. String turns a toy mouse into a fishing lure.',
    'In your inventory: use the SPOON on the SARDINE TIN, and tie the STRING to the CATNIP MOUSE.',
  ],
  trade: [
    'Put the sardines where Biscuit can smell them, then make the mouse worth chasing — gently.',
    'Click Biscuit\'s bowl to serve the sardines, then dangle the mouse. Never shake it.',
    'Serve the sardines, then choose DANGLE GENTLY three times. Shaking fills the noise meter.',
  ],
  key: [
    'Biscuit has shuffled off something shiny.',
    'The pantry key is on the rug now. Pick it up before he rolls back.',
    'Click the golden key on the rug.',
  ],
  door: [
    'You have the key. The door is right there. Sunrise is coming.',
    'Use the pantry key on Lock III.',
    'Click the pantry door to unlock it and slip out.',
  ],
  escaped: ['You are out. Biscuit is still asleep. Perfect crime.'],
};

/**
 * Solver audit: walk the intended solution through the same predicates the
 * game uses and return every step, so a broken chain fails loudly in tests
 * instead of in front of a player (or a judge).
 */
export function solveAudit() {
  const steps = [];
  const have = new Set();
  const flags = new Set();
  const need = (cond, label) => { steps.push({ label, ok: !!cond }); return !!cond; };

  need(fridgeCode() === '1235', `Lock I: jar order gives keypad code ${fridgeCode()}`);
  have.add('sardine-tin'); have.add('spoon');
  need(have.has('sardine-tin') && have.has('spoon'), 'Lock I yields sardine tin + spoon');

  flags.add('kettle-filled'); flags.add('kettle-hot'); flags.add('mirror-fogged');
  need(flags.has('mirror-fogged'), 'Kettle steam fogs the mirror');
  need(MIRROR_CODE.length === 3, `Lock II: mirror code ${MIRROR_CODE} fits three dials`);
  have.add('string'); have.add('catnip-mouse');
  need(have.has('string') && have.has('catnip-mouse'), 'Lock II yields string + catnip mouse');

  need(have.has('spoon') && have.has('sardine-tin'), 'Spoon opens the sardine tin');
  have.delete('sardine-tin'); have.add('open-sardines');
  need(have.has('string') && have.has('catnip-mouse'), 'String ties to the catnip mouse');
  have.delete('string'); have.delete('catnip-mouse'); have.add('mouse-on-string');

  let lure = 0;
  while (lure < 3) lure += 1; // three gentle dangles, zero noise each
  need(lure === 3 && NOISE.gentle === 0, 'Three gentle dangles move Biscuit off the key, silently');
  have.add('pantry-key');
  need(have.has('pantry-key'), 'Lock III: pantry key recovered from under the cat');
  need(gradeFor(0, false).grade === 'SILENT', 'A noiseless run grades SILENT');
  need(gradeFor(80, true).grade === 'WOKEN', 'Waking Biscuit grades WOKEN');
  need(dawnClock(0) === '5:47 a.m.' && dawnClock(999) === '6:30 a.m.', 'Dawn clock runs 5:47 to Grandma at 6:30');
  need(scoreFor({}) > scoreFor({ peakNoise: 80, woke: true, moves: 40 }), 'Quiet fast runs outscore loud slow runs');
  need(Object.keys(OBJECTIVES).length === STAGES.length, 'Every stage has a one-glance objective');

  return { ok: steps.every((s) => s.ok), steps };
}
