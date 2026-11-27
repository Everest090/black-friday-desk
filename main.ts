// black-friday-deal-finder-01 entrypoint (Node 22, standard library only).
//
// The site is plain static files under app/ with no build step and no network dependency. This program
// copies app/ and screenshots/ into the grader's output directory and writes dossier.json, the judge's
// view of the entry (cover sheet plus a source outline), using the vendored make.fun library.

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's published caps. A tree over them would be refused, so fail loudly here instead.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  app_max_files: 993,
  app_max_bytes: 16_777_216,
} as const;

const appDir = join(root, 'app');
const shotsDir = join(root, 'screenshots');

if (!existsSync(join(appDir, 'index.html'))) throw new Error('app/index.html is missing');
if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing');

mkdirSync(out, { recursive: true });
rmSync(join(out, 'app'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

const indexBytes = statSync(join(out, 'app', 'index.html')).size;
if (indexBytes > 1_048_576) throw new Error(`app/index.html is ${indexBytes} bytes, over the 1 MiB cap`);

writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
