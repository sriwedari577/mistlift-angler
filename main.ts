// Mistlift Angler hand-in program (Node 22, standard library only).
// Hook the dawn leapers before the mist lifts: the game is the static
// game/ folder beside this file (plain ES modules, canvas art, WebAudio
// synth, no network), and this program copies game/ and screenshots/ to
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// dossier.json with buildDossier from the vendored make.fun library.
// Two runs write byte-identical output: copying is verbatim and the
// dossier is a pure function of the copied files.
//
// Play locally:  node serve.ts        (then open the printed address)
// Hand in test:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: 160 KiB of source text in the dossier, at most 4
// screenshots of 256 KiB, and game/ within its file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Mistlift Angler: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('Mistlift Angler: dossier refused: ' + err.message);
  process.exitCode = 1;
}
