// PRISMFALL hand-in: copies the static game and its screenshots to
// the output directory and writes the dossier the judge reads.
// Runs on Node 22 with the standard library only; the vendored
// make.fun library builds dossier.json from exactly those files.
// MAKEFUN_OUTPUT_DIR overrides /output when running outside the
// grader, and identical input always produces identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps for this bounty: dossier text budget, four screenshots of at
// most 256 KiB, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('PRISMFALL hand-in ready: game/, screenshots/, dossier.json');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier failed: ${err.message}`);
  process.exitCode = 1;
}
