// Solver audit + derivation checks. Run: node test.mjs
import { fridgeCode, MIRROR_CODE, NOISE, gradeFor, solveAudit, JAM_JARS, dawnClock, scoreFor, OBJECTIVES, STAGES } from './game/src/puzzles.js';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

let failures = 0;
const check = (label, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);
  if (!ok) failures += 1;
};

check('jam jars are four, all weights distinct', JAM_JARS.length === 4 && new Set(JAM_JARS.map((j) => j.grams)).size === 4);
check(`fridge code derives from jar order (${fridgeCode()})`, fridgeCode() === '1235');
check('mirror code fits three dials', /^[0-9]{3}$/.test(MIRROR_CODE));
check('gentle dangles are silent, shaking is not', NOISE.gentle === 0 && NOISE.shakeMouse >= 15);
check('grades: silent / stirred / woken', gradeFor(0, false).grade === 'SILENT'
  && gradeFor(40, false).grade === 'STIRRED' && gradeFor(100, true).grade === 'WOKEN');

const audit = solveAudit();
for (const step of audit.steps) check(`solve: ${step.label}`, step.ok);
check('whole chain solvable start-to-finish', audit.ok);
check('dawn clock + score + objectives', dawnClock(13) === '6:00 a.m.' && scoreFor({ bestStreak: 5 }) > scoreFor({}) && STAGES.every((st) => OBJECTIVES[st]));

// Offline guarantee: no network reference anywhere under game/.
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const gameFiles = walk(new URL('./game', import.meta.url).pathname);
const networky = gameFiles.filter((f) => /https?:\/\/|url\(\s*['"]?\/\//.test(readFileSync(f, 'utf8')));
check(`game/ has no network references (${gameFiles.length} files)`, networky.length === 0);
check('game/index.html exists', gameFiles.some((f) => f.endsWith('game/index.html')));

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
