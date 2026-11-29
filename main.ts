// main.ts — hand-in program for STRESSPOINT: Contraption & Crash Foundry.
// Bounty: "Make the best physics sandbox game" (best-physics-sandbox-game-20261129-0300)
// Author: Idin Iskandar, 2026. Node 22 standard library only.
//
// What it does:
//   1. Resolves the output directory from MAKEFUN_OUTPUT_DIR, else /output.
//   2. Creates the output directory FIRST, then deletes only its CONTENTS
//      one by one. It NEVER removes the output directory itself, because the
//      grader bind-mounts that directory and removing it fails the run.
//   3. Copies game/ and screenshots/ into the output directory, sorted, so
//      two runs write byte-identical trees.
//   4. Calls buildDossier from ./vendor/makefun-game.ts over the output
//      directory (game/ + screenshots/ already copied in) with the scorer's
//      caps, and writes the returned Uint8Array to <output>/dossier.json.
//      Interface fix 2026-11-29: the kit's signature is buildDossier(out,
//      caps); the earlier buildDossier(gameDir, screenshotsDir) form failed
//      with "caps.text_max_bytes must be a positive integer, not undefined".
//   5. Prints a short post-build summary (copied file count, total bytes,
//      dossier byte size) and exits 0 well within the 10 second budget.
//
// Determinism: no timestamps, no random names, stable sorted ordering.

import { mkdir, readdir, rm, copyFile, stat, writeFile } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR
    ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
    : '/output';
}

async function clearOutputContents(outputDir: string): Promise<void> {
  // The output directory itself is created first and is never removed.
  await mkdir(outputDir, { recursive: true });
  const entries = await readdir(outputDir);
  entries.sort();
  for (const entry of entries) {
    await rm(join(outputDir, entry), { recursive: true, force: true });
  }
}

async function copyTreeSorted(sourceDir: string, targetDir: string): Promise<{ files: number; bytes: number }> {
  await mkdir(targetDir, { recursive: true });
  const entries = await readdir(sourceDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  let files = 0;
  let bytes = 0;
  for (const entry of entries) {
    const source = join(sourceDir, entry.name);
    const target = join(targetDir, entry.name);
    if (entry.isDirectory()) {
      const sub = await copyTreeSorted(source, target);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      await copyFile(source, target);
      const info = await stat(source);
      files += 1;
      bytes += info.size;
    }
  }
  return { files, bytes };
}

async function buildHandIn(): Promise<void> {
  const outputDir = resolveOutputDir();
  await clearOutputContents(outputDir);

  // Fail loudly with a clear message if the expected inputs are missing,
  // instead of copying an empty tree and writing a bogus dossier.
  for (const required of ['game', 'screenshots']) {
    const info = await stat(join(repoRoot, required)).catch(() => null);
    if (!info || !info.isDirectory()) {
      throw new Error(`STRESSPOINT hand-in failed: missing required directory ${join(repoRoot, required)}`);
    }
  }

  const gameResult = await copyTreeSorted(join(repoRoot, 'game'), join(outputDir, 'game'));
  const screenshotsResult = await copyTreeSorted(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  // The scorer's own caps (reference/gate.json) — see the kit's starter
  // main.ts for the canonical form: buildDossier(out, caps), where out is
  // the output dir already holding game/ + screenshots/.
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  const dossier: Uint8Array = buildDossier(outputDir, caps);
  await writeFile(join(outputDir, 'dossier.json'), dossier);

  const totalFiles = gameResult.files + screenshotsResult.files;
  const totalBytes = gameResult.bytes + screenshotsResult.bytes;
  console.log(`STRESSPOINT hand-in built into ${outputDir}`);
  console.log(`copied files: ${totalFiles} (${totalBytes} bytes)`);
  console.log(`dossier.json: ${dossier.byteLength} bytes`);
  console.log('build complete, exit 0');
}

await buildHandIn();
