// Farlight Survey hand-in program for make.fun (Node 22, standard library only).
// It stages the static game and its maker-captured screenshots, then asks the kit library
// to write the exact dossier the scorer expects.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repositoryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function prepareOutputDirectory(): void {
  mkdirSync(outputRoot, { recursive: true });
  for (const entry of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outputRoot, entry), { recursive: true, force: true });
  }
}

function copyEntryPayload(): void {
  cpSync(join(repositoryRoot, 'game'), join(outputRoot, 'game'), { recursive: true });
  mkdirSync(join(outputRoot, 'screenshots'), { recursive: true });
  const screenshots = join(repositoryRoot, 'screenshots');
  if (existsSync(screenshots)) {
    cpSync(screenshots, join(outputRoot, 'screenshots'), { recursive: true });
  }
}

function writeGameDossier(): void {
  const dossier = buildDossier(outputRoot, dossierCaps);
  writeFileSync(join(outputRoot, 'dossier.json'), dossier);
  console.log(`Farlight Survey dossier written to ${join(outputRoot, 'dossier.json')}`);
}

try {
  prepareOutputDirectory();
  copyEntryPayload();
  writeGameDossier();
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
