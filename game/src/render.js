// The one room, drawn as a single hand-built SVG frame. Warm cream / brick /
// teal vector art with thick outlines and oversized objects so every brief
// element — three labelled locks, the keypad, the clue jars, the cat asleep
// on the key — reads at thumbnail size. Pure function of game state.

import { JAM_JARS, MIRROR_CODE } from './puzzles.js';

const INK = '#3a2418';

function badge(x, y, text, done) {
  return `<g transform="translate(${x},${y})">
    <rect x="-78" y="-20" width="156" height="40" rx="20" fill="${done ? '#3f7d4e' : '#b33a2b'}" stroke="${INK}" stroke-width="4"/>
    <text x="0" y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#fff7e8" letter-spacing="1">${done ? '✓ ' : ''}${text}</text>
  </g>`;
}

function jar(x, y, jarData) {
  return `<g transform="translate(${x},${y})">
    <rect x="-34" y="-58" width="68" height="92" rx="12" fill="${jarData.colour}" stroke="${INK}" stroke-width="4"/>
    <rect x="-38" y="-72" width="76" height="20" rx="7" fill="#f2c14e" stroke="${INK}" stroke-width="4"/>
    <rect x="-27" y="-34" width="54" height="52" rx="6" fill="#fff7e8" stroke="${INK}" stroke-width="3"/>
    <text x="0" y="-13" text-anchor="middle" font-size="13.5" font-weight="900" fill="${INK}">${jarData.name}</text>
    <text x="0" y="9" text-anchor="middle" font-size="17" font-weight="900" fill="#b33a2b">${jarData.grams}g</text>
  </g>`;
}

function cat(state) {
  const shift = state.catShift * 30;
  const awake = state.catAwake;
  const headLift = awake ? -26 : state.catShift > 0 ? -12 : 0;
  const eye = awake
    ? '<circle cx="-16" cy="-6" r="7" fill="#2c1a10"/><circle cx="26" cy="-6" r="7" fill="#2c1a10"/>'
    : '<path d="M-26,-4 q10,8 20,0 M16,-4 q10,8 20,0" stroke="#2c1a10" stroke-width="5" fill="none" stroke-linecap="round"/>';
  const zzz = awake ? '' : `<text x="86" y="-118" font-size="34" font-weight="900" fill="#7a5a3a" class="zzz">z</text>
    <text x="112" y="-146" font-size="46" font-weight="900" fill="#7a5a3a" class="zzz z2">Z</text>`;
  return `<g transform="translate(${900 + shift},604) scale(0.82)"><g class="cat-breathe">
    <ellipse cx="0" cy="66" rx="196" ry="34" fill="#a33f31" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="0" cy="66" rx="150" ry="23" fill="#c9573f"/>
    <path d="M150,30 q96,-6 84,-78 q-6,-34 -40,-30" fill="none" stroke="#d97c2b" stroke-width="34" stroke-linecap="round"/>
    <path d="M150,30 q96,-6 84,-78" fill="none" stroke="${INK}" stroke-width="38" stroke-linecap="round" opacity="0.12"/>
    <ellipse cx="0" cy="18" rx="168" ry="74" fill="#e8933c" stroke="${INK}" stroke-width="5"/>
    <path d="M-90,-38 q14,44 2,88 M-30,-52 q14,52 2,104 M34,-50 q14,50 2,100 M96,-34 q12,40 2,80" stroke="#c46a1e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <ellipse cx="-96" cy="66" rx="52" ry="20" fill="#f4a950" stroke="${INK}" stroke-width="4"/>
    <g transform="translate(-128,${-34 + headLift})">
      <path d="M-52,-38 L-66,-92 L-14,-64 Z" fill="#e8933c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M44,-44 L58,-96 L76,-38 Z" fill="#e8933c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M-50,-52 L-57,-80 L-28,-62 Z M50,-56 L56,-82 L66,-50 Z" fill="#f6c6a5"/>
      <circle cx="4" cy="0" r="66" fill="#f09a44" stroke="${INK}" stroke-width="5"/>
      <path d="M-24,-58 q6,16 0,30 M4,-64 q6,16 0,30 M32,-56 q6,14 0,28" stroke="#c46a1e" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eye}
      <path d="M-2,14 l14,0 l-7,10 Z" fill="#c9576b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M5,24 q0,12 -14,12 M5,24 q2,12 16,10" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M-58,12 h-34 M-54,28 l-30,10 M64,10 h34 M60,26 l30,10" stroke="#fff7e8" stroke-width="4" stroke-linecap="round"/>
      ${zzz}
    </g>
    ${awake ? '' : `<g class="dream"><circle cx="-168" cy="-178" r="13" fill="#fff7e8" opacity="0.9"/><circle cx="-208" cy="-228" r="31" fill="#fff7e8" stroke="#3a2418" stroke-width="3"/><text x="-208" y="-214" text-anchor="middle" font-size="30">🐟</text></g>`}
    <text x="18" y="112" text-anchor="middle" font-size="19" font-weight="900" fill="#fff7e8" letter-spacing="2">BISCUIT</text></g>
  </g>`;
}

function goldenKey(x, y, scale = 1) {
  return `<g transform="translate(${x},${y}) scale(${scale})" class="key-glint">
    <circle cx="-34" cy="0" r="20" fill="none" stroke="#e8a812" stroke-width="11"/>
    <rect x="-16" y="-6" width="74" height="12" rx="6" fill="#f2c14e" stroke="${INK}" stroke-width="3"/>
    <rect x="34" y="4" width="11" height="24" fill="#f2c14e" stroke="${INK}" stroke-width="3"/>
    <rect x="52" y="4" width="11" height="17" fill="#f2c14e" stroke="${INK}" stroke-width="3"/>
    <path d="M-58,-34 l4,12 l12,4 l-12,4 l-4,12 l-4,-12 l-12,-4 l12,-4 Z" fill="#ffe27a"/>
  </g>`;
}

export function roomSVG(state) {
  const fridgeOpen = state.fridgeOpen;
  const drawerOpen = state.drawerOpen;
  const steam = state.kettleHot || state.mirrorFogged;
  const mirror = state.mirrorFogged
    ? `<rect x="592" y="178" width="176" height="176" rx="88" fill="#dcebe8" stroke="${INK}" stroke-width="6"/>
       <ellipse cx="680" cy="266" rx="76" ry="76" fill="#ffffff" opacity="0.55"/>
       <text x="680" y="252" text-anchor="middle" font-size="18" font-weight="700" fill="#5b7d7a" font-style="italic">steam writing…</text>
       <text x="680" y="312" text-anchor="middle" font-size="46" font-weight="900" fill="#33524e" letter-spacing="2">${MIRROR_CODE.split('').join('·')}</text>`
    : `<rect x="592" y="178" width="176" height="176" rx="88" fill="#bfe0da" stroke="${INK}" stroke-width="6"/>
       <path d="M626,330 L716,206 M664,342 L744,232" stroke="#eefaf6" stroke-width="17" stroke-linecap="round" opacity="0.8"/>
       <text x="680" y="382" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a3a">mirror</text>`;

  const fridge = fridgeOpen
    ? `<rect x="56" y="292" width="244" height="356" rx="20" fill="#dff2ec" stroke="${INK}" stroke-width="6"/>
       <rect x="56" y="292" width="244" height="356" rx="20" fill="none" stroke="#2e7d74" stroke-width="16"/>
       <path d="M72,420 h212 M72,530 h212" stroke="#9fc9c0" stroke-width="8"/>
       ${state.tookFridgeLoot ? '<text x="178" y="472" text-anchor="middle" font-size="16" font-weight="800" fill="#5b7d7a">empty but for pickles</text><g><rect x="96" y="356" width="44" height="58" rx="9" fill="#7fae5a" stroke="#3a2418" stroke-width="3"/><rect x="158" y="366" width="38" height="48" rx="9" fill="#c93b4a" stroke="#3a2418" stroke-width="3"/><rect x="212" y="356" width="44" height="58" rx="9" fill="#e8893a" stroke="#3a2418" stroke-width="3"/></g>' : `
       <g transform="translate(128,392)"><rect x="-46" y="-24" width="92" height="48" rx="22" fill="#8fb7c9" stroke="${INK}" stroke-width="4"/>
       <text x="0" y="2" text-anchor="middle" font-size="15" font-weight="900" fill="${INK}">SARDINES</text>
       <path d="M-30,14 q30,-14 60,0" stroke="#33524e" stroke-width="5" fill="none"/></g>
       <g transform="translate(238,388) rotate(24)"><ellipse cx="0" cy="-24" rx="17" ry="24" fill="#d9dee2" stroke="${INK}" stroke-width="4"/>
       <rect x="-5" y="0" width="10" height="52" rx="5" fill="#b9c2c9" stroke="${INK}" stroke-width="3"/></g>
       <text x="178" y="486" text-anchor="middle" font-size="19" font-weight="900" fill="#b33a2b">click to take both</text>`}
       <rect x="300" y="306" width="34" height="330" rx="14" fill="#2e7d74" stroke="${INK}" stroke-width="5"/>`
    : `<rect x="56" y="292" width="244" height="356" rx="20" fill="#2e7d74" stroke="${INK}" stroke-width="6"/>
       <path d="M56,404 h244" stroke="${INK}" stroke-width="5"/>
       <rect x="76" y="322" width="86" height="58" rx="8" fill="#fff7e8" stroke="${INK}" stroke-width="3" transform="rotate(-4 119 351)"/>
       <text x="119" y="346" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">DON'T</text>
       <text x="119" y="366" text-anchor="middle" font-size="14" font-weight="900" fill="#b33a2b">WAKE HIM!</text>
       <rect x="196" y="430" width="82" height="118" rx="12" fill="#22333a" stroke="${INK}" stroke-width="4"/>
       <rect x="208" y="442" width="58" height="26" rx="5" fill="#bfe8c9"/>
       <text x="237" y="461" text-anchor="middle" font-size="17" font-weight="900" fill="#22333a">_ _ _ _</text>
       ${[0,1,2].map((r) => [0,1,2].map((c) =>
         `<circle cx="${216 + c * 21}" cy="${486 + r * 21}" r="8" fill="#f2c14e" stroke="${INK}" stroke-width="2"/>`).join('')).join('')}
       <rect x="268" y="416" width="14" height="92" rx="7" fill="#d9dee2" stroke="${INK}" stroke-width="3"/>
       <text x="140" y="612" text-anchor="middle" font-size="19" font-weight="900" fill="#dff2ec" letter-spacing="2">FRIDGE</text>`;

  const drawer = drawerOpen
    ? `<rect x="520" y="512" width="252" height="104" rx="12" fill="#8a5a34" stroke="${INK}" stroke-width="5"/>
       <rect x="534" y="524" width="224" height="80" rx="9" fill="#5e3d22"/>
       ${state.tookDrawerLoot ? '<text x="646" y="572" text-anchor="middle" font-size="19" font-weight="800" fill="#f6e3c2">just crumbs now</text>' : `
       <circle cx="586" cy="564" r="27" fill="#e8dcc4" stroke="${INK}" stroke-width="4"/>
       <path d="M562,552 q24,12 48,0 M562,570 q24,12 48,0" stroke="#b39b72" stroke-width="4" fill="none"/>
       <g transform="translate(686,562)"><ellipse cx="0" cy="8" rx="34" ry="20" fill="#9aa3ad" stroke="${INK}" stroke-width="4"/>
       <circle cx="-30" cy="-6" r="15" fill="#9aa3ad" stroke="${INK}" stroke-width="4"/>
       <path d="M-40,-18 l-4,-14 l14,8 M-20,-20 l2,-14 l12,10" fill="#9aa3ad" stroke="${INK}" stroke-width="3"/>
       <path d="M32,10 q34,4 30,-22" stroke="#c9576b" stroke-width="6" fill="none" stroke-linecap="round"/></g>
       <text x="646" y="640" text-anchor="middle" font-size="18" font-weight="900" fill="#b33a2b">click to take both</text>`}`
    : `<rect x="520" y="512" width="252" height="104" rx="12" fill="#a06a3a" stroke="${INK}" stroke-width="5"/>
       <rect x="538" y="528" width="216" height="72" rx="9" fill="#8a5a34" stroke="${INK}" stroke-width="3"/>
       ${[0,1,2].map((i) => `<g transform="translate(${592 + i * 54},564)">
         <circle r="21" fill="#22333a" stroke="#f2c14e" stroke-width="4"/>
         <text y="8" text-anchor="middle" font-size="22" font-weight="900" fill="#fff7e8">?</text></g>`).join('')}
       <text x="646" y="640" text-anchor="middle" font-size="17" font-weight="900" fill="#5e3d22">DIAL DRAWER</text>`;

  const door = state.doorOpen
    ? `<rect x="1092" y="168" width="156" height="482" fill="#ffd98a" stroke="${INK}" stroke-width="6"/>
       <circle cx="1170" cy="300" r="52" fill="#ffb03a"/>
       <path d="M1092,650 L1170,470 L1248,650 Z" fill="#f6e3c2" opacity="0.65"/>
       <text x="1170" y="560" text-anchor="middle" font-size="24" font-weight="900" fill="#8a4b12">SUNRISE!</text>`
    : `<rect x="1092" y="168" width="156" height="482" rx="10" fill="#8a4b2a" stroke="${INK}" stroke-width="6"/>
       <rect x="1114" y="196" width="112" height="170" rx="8" fill="#9c5832" stroke="${INK}" stroke-width="4"/>
       <rect x="1114" y="392" width="112" height="220" rx="8" fill="#9c5832" stroke="${INK}" stroke-width="4"/>
       <circle cx="1124" cy="408" r="13" fill="#f2c14e" stroke="${INK}" stroke-width="4"/>
       <g transform="translate(1170,470)"><rect x="-30" y="-6" width="60" height="52" rx="10" fill="#5b6670" stroke="${INK}" stroke-width="4"/>
       <path d="M-18,-6 v-16 a18,18 0 0 1 36,0 v16" fill="none" stroke="#5b6670" stroke-width="11"/>
       <circle cx="0" cy="14" r="8" fill="#22333a"/><rect x="-4" y="14" width="8" height="18" fill="#22333a"/></g>
       <text x="1170" y="640" text-anchor="middle" font-size="17" font-weight="900" fill="#f6e3c2">PANTRY DOOR</text>`;

  const keyOnRug = !state.keyTaken && state.catShift < 3
    ? goldenKey(692, 660, 0.95)
    : !state.keyTaken
      ? goldenKey(688, 648, 1.15)
      : '';

  const bowl = `<g transform="translate(560,644)">
      <path d="M-52,0 h104 l-14,34 h-76 Z" fill="#b33a2b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      ${state.sardinesServed ? '<ellipse cx="0" cy="-4" rx="40" ry="11" fill="#8fb7c9" stroke="#33524e" stroke-width="3"/><path d="M-26,-6 q12,-8 24,0 M2,-8 q12,-8 24,0" stroke="#33524e" stroke-width="4" fill="none"/>' : ''}
      <text y="58" text-anchor="middle" font-size="14" font-weight="900" fill="#7a5a3a">BISCUIT'S BOWL</text></g>`;

  const dangling = state.mouseDangling
    ? `<g class="dangle"><path d="M884,0 q-12,260 2,472" stroke="#e8dcc4" stroke-width="5" fill="none"/>
       <g transform="translate(886,500)"><ellipse cx="0" cy="8" rx="36" ry="21" fill="#9aa3ad" stroke="${INK}" stroke-width="4"/>
       <circle cx="-32" cy="-7" r="16" fill="#9aa3ad" stroke="${INK}" stroke-width="4"/>
       <path d="M34,10 q36,4 32,-24" stroke="#c9576b" stroke-width="6" fill="none" stroke-linecap="round"/>
       <circle cx="-38" cy="-10" r="3.5" fill="${INK}"/></g></g>`
    : '';

  return `<svg viewBox="0 0 1280 720" role="img" aria-label="Grandma's pantry: a fridge with a keypad, jam jars, a kettle, a mirror, a dial drawer, and Biscuit the cat asleep on the pantry key in front of the locked door.">
  <defs>
    <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7d6aa8"/><stop offset="0.55" stop-color="#e8836b"/><stop offset="1" stop-color="#ffd98a"/>
    </linearGradient>
  </defs>
  <defs><linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e8c8"/><stop offset="1" stop-color="#eecfa0"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#wall)"/>
  <polygon class="sunray" points="826,278 1044,278 1280,720 980,720" fill="#ffd98a"/>
  <ellipse cx="640" cy="706" rx="620" ry="26" fill="#3a2418" opacity="0.18"/>
  <rect y="470" width="1280" height="250" fill="#c98d54"/>
  ${[0,1,2,3,4,5].map((i) => `<path d="M0,${512 + i * 40} H1280" stroke="#a96f3c" stroke-width="4"/>`).join('')}
  <rect y="440" width="1280" height="34" fill="#2e7d74"/>
  ${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 80 + 8}" y="447" width="64" height="20" rx="4" fill="#359186"/>`).join('')}

  <g>
    <rect x="826" y="52" width="218" height="226" rx="14" fill="url(#dawn)" stroke="${INK}" stroke-width="7"/>
    <circle cx="935" cy="238" r="40" fill="#ffd98a"/>
    <path d="M935,52 v226 M826,165 h218" stroke="${INK}" stroke-width="6"/>
    <path d="M826,52 q44,60 20,140 l-20,0 Z M1044,52 q-44,60 -20,140 l20,0 Z" fill="#b33a2b" stroke="${INK}" stroke-width="4"/>
    <text x="935" y="306" text-anchor="middle" font-size="17" font-weight="900" fill="#7a5a3a">sunrise soon…</text>
  </g>

  <g transform="translate(562,122)">
    <circle r="52" fill="#fff7e8" stroke="${INK}" stroke-width="6"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${Math.sin(a) * 42}" cy="${-Math.cos(a) * 42}" r="3.5" fill="${INK}"/>`; }).join('')}
    <path d="M0,0 L-24,-26 M0,0 L34,20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <circle r="6" fill="#b33a2b"/>
    <text y="78" text-anchor="middle" font-size="16" font-weight="900" fill="#7a5a3a">5:47 a.m.</text>
  </g>

  <g>
    <rect x="36" y="196" width="372" height="18" rx="8" fill="#8a5a34" stroke="${INK}" stroke-width="4"/>
    ${JAM_JARS.map((j, i) => jar(92 + i * 94, 164, j)).join('')}
    <g transform="translate(208,258) rotate(-2)">
      <rect x="-162" y="-32" width="324" height="62" rx="8" fill="#fff7e8" stroke="${INK}" stroke-width="4"/>
      <circle cx="0" cy="-34" r="9" fill="#b33a2b" stroke="${INK}" stroke-width="3"/>
      <text text-anchor="middle" y="-6" font-size="17" font-weight="800" fill="${INK}">Grandma: “Fridge code, dear —</text>
      <text text-anchor="middle" y="20" font-size="17" font-weight="800" fill="#b33a2b">lightest first, first numbers!”</text>
    </g>
  </g>

  <g stroke="${INK}" stroke-width="4">
    <path d="M420,150 v30 M474,150 v30" stroke="#7a5a3a" stroke-width="6"/>
    <circle cx="420" cy="214" r="34" fill="#5b6670"/><circle cx="420" cy="214" r="23" fill="#78838d"/>
    <circle cx="474" cy="210" r="28" fill="#8a4b2a"/><circle cx="474" cy="210" r="18" fill="#a96f3c"/>
  </g>
  <text x="447" y="262" text-anchor="middle" font-size="14" font-weight="900" fill="#b33a2b">noisy pans!</text>

  ${mirror}

  <rect x="340" y="452" width="452" height="26" rx="8" fill="#8a5a34" stroke="${INK}" stroke-width="4"/>
  <rect x="352" y="478" width="428" height="172" fill="#e8c795" stroke="${INK}" stroke-width="4"/><rect x="368" y="496" width="128" height="136" rx="8" fill="#deb87f" stroke="${INK}" stroke-width="3"/><circle cx="482" cy="564" r="7" fill="#8a5a34"/>
  <g>
    <rect x="368" y="414" width="128" height="40" rx="8" fill="#22333a" stroke="${INK}" stroke-width="4"/>
    <circle cx="404" cy="434" r="14" fill="#39464f"/><circle cx="462" cy="434" r="14" fill="#39464f"/>
    ${state.kettleHot ? '<circle cx="432" cy="434" r="17" fill="#e85d3a" opacity="0.85"/>' : ''}
    <g transform="translate(432,384)">
      <path d="M-42,30 q-6,-52 42,-56 q48,4 42,56 Z" fill="#c9573f" stroke="${INK}" stroke-width="5"/>
      <path d="M38,-34 q34,-8 30,16 q-2,14 -26,12" fill="none" stroke="${INK}" stroke-width="9"/>
      <path d="M-40,-22 l-30,-18 l8,30 Z" fill="#c9573f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="-14" y="-66" width="28" height="14" rx="6" fill="${INK}"/>
      $
      $
    </g>
    ${steam ? `<g class="steam" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.75">
      <path d="M392,318 q-16,-34 4,-62 q18,-26 6,-56"/>
      <path d="M438,312 q-14,-38 8,-68 q20,-28 10,-58"/>
      <path d="M560,360 q30,-40 66,-58"/></g>` : ''}
  </g>
  <g>
    <path d="M618,452 v-44 q0,-22 26,-22 h18" fill="none" stroke="#5b6670" stroke-width="13" stroke-linecap="round"/>
    <rect x="596" y="436" width="168" height="20" rx="9" fill="#9fc9c0" stroke="${INK}" stroke-width="4"/>
    <text x="680" y="428" text-anchor="middle" font-size="15" font-weight="900" fill="#5b7d7a">sink</text>
  </g>

  <g transform="translate(330,560)"><path d="M-34,60 q-8,-78 34,-86 q42,8 34,86 Z" fill="#e8dcc4" stroke="${INK}" stroke-width="4"/>
  <text y="18" text-anchor="middle" font-size="15" font-weight="900" fill="#7a5a3a">FLOUR</text>
  ${state.biscuitFound ? '' : '<circle cx="30" cy="46" r="17" fill="#b33a2b" stroke="#3a2418" stroke-width="3"/><text x="30" y="53" text-anchor="middle" font-size="16">🍪</text>'}</g>
  ${fridge}
  ${drawer}
  ${door}
  ${cat(state)}
  ${keyOnRug}
  ${bowl}
  ${dangling}
  ${badge(178, 318, 'LOCK I', state.tookFridgeLoot)}
  ${badge(646, 486, 'LOCK II', state.tookDrawerLoot)}
  ${badge(1170, 136, 'LOCK III', state.doorOpen)}
  ${state.catShift >= 3 && !state.keyTaken ? '<text x="664" y="606" text-anchor="middle" font-size="22" font-weight="900" fill="#b33a2b">the key is free!</text>' : ''}
</svg>`;
}

export const ITEM_META = {
  'sardine-tin': { icon: '🐟', name: 'Sardine tin', blurb: 'Sealed tight. Needs a lever.' },
  spoon: { icon: '🥄', name: 'Spoon', blurb: 'Grandma\'s tin-opener of last resort.' },
  'open-sardines': { icon: '🐟', name: 'Open sardines', blurb: 'Biscuit\'s favourite perfume.' },
  string: { icon: '🧵', name: 'String', blurb: 'Long enough for a fishing lure.' },
  'catnip-mouse': { icon: '🐭', name: 'Catnip mouse', blurb: 'Smells like destiny to a cat.' },
  'mouse-on-string': { icon: '🎣', name: 'Mouse on string', blurb: 'A lure fit for a king. A cat king.' },
  'pantry-key': { icon: '🗝️', name: 'Pantry key', blurb: 'Warm. Slightly furry. Yours.' },
  biscuit: { icon: '🍪', name: 'Emergency biscuit', blurb: 'Grandma\'s secret. +120 score.' },
};
