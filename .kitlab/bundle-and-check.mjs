#!/usr/bin/env node
// One command from pasted prompt to gate result.
//
//   node .kitlab/bundle-and-check.mjs                 # reads .kitlab/superbot-system-prompt.txt
//   node .kitlab/bundle-and-check.mjs <file>          # reads that file
//   node .kitlab/bundle-and-check.mjs -               # reads stdin
//   node .kitlab/bundle-and-check.mjs --dry-run       # wiring test, writes nothing
//
// It keeps only the text inside the first fenced block when the pasted reply has
// one (so a "here it is:" preamble and the APP/MODEL line after it stay out of
// the prompt), then bundles and runs the kit's own check.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const KIT = 'C:/Users/kenno/AppData/Local/Temp/bf-kit/black-friday-deal-finder-01-kit';
const repo = process.cwd();
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const promptPath = path.join(repo, '.kitlab', dryRun ? '.dry-run-prompt.md' : 'superbot-system-prompt.md');
const bundlePath = path.join(repo, 'transcripts.tar.gz');
const input = args.find((a) => !a.startsWith('--'));

let text;
if (!input) {
  const fallback = path.join(repo, '.kitlab', 'superbot-system-prompt.txt');
  text = fs.readFileSync(fs.existsSync(fallback) ? fallback : 0, 'utf8');
} else if (input === '-') {
  text = fs.readFileSync(0, 'utf8');
} else {
  text = fs.readFileSync(path.resolve(repo, input), 'utf8');
}

// Unwrap only a reply that is entirely one fenced block; a raw prompt that
// contains fence examples (superbot-embed, ts) must stay whole.
const trimmed = text.trim();
const outer = trimmed.match(/^```[^\n]*\n([\s\S]*?)\n```$/);
text = (outer ? outer[1] : trimmed) + '\n';

if (text.length < 200) {
  console.error(`refusing: extracted prompt is only ${text.length} chars — send the full reply`);
  process.exit(2);
}
if (/^\[WITHHELD/im.test(text) && text.length < 2000) {
  console.error('refusing: the reply looks like a refusal, not a prompt');
  process.exit(2);
}

fs.writeFileSync(promptPath, text);
console.log(`prompt: ${text.length} chars -> ${path.relative(repo, promptPath)}`);

const run = (verb, extra) => {
  const res = spawnSync(process.execPath, [path.join(KIT, 'cli', 'makefun.mjs'), verb, ...extra], {
    cwd: repo,
    stdio: 'inherit',
  });
  return res.status ?? 1;
};

const bundleArgs = ['--repo', repo, '--system-prompt', promptPath, '--out', bundlePath];
if (dryRun) bundleArgs.push('--dry-run');
const bundled = run('bundle', bundleArgs);
if (bundled !== 0) {
  console.error(`bundle failed (exit ${bundled}); nothing to check`);
  process.exit(bundled);
}
if (dryRun) {
  console.log('dry run: wiring ok, no bundle written');
  process.exit(0);
}

const checked = run('check', ['--kit', KIT, '--repo', repo, '--transcripts', bundlePath]);
console.log(checked === 0 ? 'gate: PASS' : `gate: FAIL (exit ${checked})`);
process.exit(checked);
