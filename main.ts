// Checked Board's entrypoint (Node 22, standard library only).
//
// `node main.ts` assembles what the grader reads: app/ and screenshots/ copied
// byte for byte into MAKEFUN_OUTPUT_DIR (or /output), then dossier.json written
// by the vendored make.fun library from those copies. Nothing is fetched and no
// package is installed; the caps below are the published ones, and the run stops
// with a plain sentence rather than writing a dossier the scorer would refuse.

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The published caps, one constant each so a failure can name the one it broke. */
const CAPS = {
  indexHtml: 1024 * 1024,
  appFiles: 993,
  appBytes: 16 * 1024 * 1024,
  screenshots: 4,
  screenshotBytes: 256 * 1024,
  dossierText: 163840,
};

/** Every regular file under a directory, as repo-relative paths with sizes. */
function walk(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(full));
    else if (entry.isFile()) found.push({ path: full, bytes: statSync(full).size });
    else throw new Error(`${relative(repo, full)} is not a plain file or directory`);
  }
  return found;
}

function stop(problem) {
  console.error(`main.ts: ${problem}`);
  process.exit(1);
}

// The two inputs must exist before anything is copied, so a typo is not a blank site.
for (const needed of ['app/index.html', 'app/style.css', 'app/data.js', 'app/views.js', 'app/main.js']) {
  try {
    statSync(join(repo, needed));
  } catch {
    stop(`${needed} is missing from the repository`);
  }
}

// Hold app/ to the caps before copying it, not after.
const appFiles = walk(join(repo, 'app'));
const appBytes = appFiles.reduce((sum, file) => sum + file.bytes, 0);
const indexBytes = appFiles.find((file) => file.path === join(repo, 'app', 'index.html'))?.bytes ?? 0;
if (appFiles.length > CAPS.appFiles) stop(`app/ holds ${appFiles.length} files, over the ${CAPS.appFiles} allowed`);
if (appBytes > CAPS.appBytes) stop(`app/ holds ${appBytes} bytes, over the ${CAPS.appBytes} allowed`);
if (indexBytes > CAPS.indexHtml) stop(`app/index.html is ${indexBytes} bytes, over the ${CAPS.indexHtml} allowed`);

const shotDir = join(repo, 'screenshots');
let shots = [];
try {
  shots = readdirSync(shotDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => ({ name: entry.name, bytes: statSync(join(shotDir, entry.name)).size }));
} catch {
  stop('screenshots/ is missing from the repository');
}
if (shots.length < 3 || shots.length > CAPS.screenshots) {
  stop(`screenshots/ holds ${shots.length} images, and the entry needs 3 or 4`);
}
for (const shot of shots) {
  if (shot.bytes > CAPS.screenshotBytes) stop(`screenshots/${shot.name} is ${shot.bytes} bytes, over 256 KiB`);
}

// Assemble the output: the site, then the shots, then the dossier.
mkdirSync(output, { recursive: true });
cpSync(join(repo, 'app'), join(output, 'app'), { recursive: true });
cpSync(shotDir, join(output, 'screenshots'), { recursive: true });

const dossier = buildDossier(output, {
  text_max_bytes: CAPS.dossierText,
  screenshots: { max: CAPS.screenshots, max_bytes: CAPS.screenshotBytes },
  app_max_files: CAPS.appFiles,
  app_max_bytes: CAPS.appBytes,
});
writeFileSync(join(output, 'dossier.json'), dossier);

console.log(
  `main.ts: ${appFiles.length} app files (${(appBytes / 1024).toFixed(1)} KiB) and ${shots.length} screenshots ` +
    `into ${output}; dossier.json ${(dossier.length / 1024).toFixed(1)} KiB`,
);
