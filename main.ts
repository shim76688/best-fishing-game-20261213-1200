// main.ts — hands Emberfin Cove in. Copies game/ and screenshots/ from
// this repository into the output directory (/output in the grader, or
// MAKEFUN_OUTPUT_DIR when run locally) and writes dossier.json there with
// the kit library. Deterministic: sorted walks, no timestamps, so two
// runs produce identical bytes.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

// The competition's dossier caps: 160 KiB of source text, at most four
// screenshots of 256 KiB, game tree within its file/byte/path limits.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(fromDir: string, toDir: string): number {
  let files = 0;
  mkdirSync(toDir, { recursive: true });
  const entries = readdirSync(fromDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) {
      files += copyTree(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      files += 1;
    }
  }
  return files;
}

function main(): void {
  for (const required of ['game/index.html', 'screenshots']) {
    if (!existsSync(join(repoDir, required))) {
      throw new Error(`missing ${required} — run from the entry repository`);
    }
  }
  // Start from a clean output tree so stale files can never leak in.
  if (existsSync(outDir)) {
    for (const name of ['game', 'screenshots', 'dossier.json']) {
      rmSync(join(outDir, name), { recursive: true, force: true });
    }
  }
  mkdirSync(outDir, { recursive: true });

  const gameFiles = copyTree(join(repoDir, 'game'), join(outDir, 'game'));
  const shotFiles = copyTree(join(repoDir, 'screenshots'), join(outDir, 'screenshots'));

  const dossier = buildDossier(repoDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  const rel = relative(process.cwd(), outDir) || outDir;
  console.log(`emberfin-cove: ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossier.length} bytes -> ${rel}`);
  if (!statSync(join(outDir, 'dossier.json')).isFile()) throw new Error('dossier.json was not written');
}

main();
