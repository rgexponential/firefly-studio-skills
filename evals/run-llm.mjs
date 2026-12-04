#!/usr/bin/env node
// Runs the routing and behavioral suites in sequence, even if the first one has
// failures, and exits non-zero if either suite failed. Extra arguments are passed
// to both promptfoo runs (for example `npm run eval:llm -- --repeat 3`).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const promptfooDir = join(here, 'node_modules', 'promptfoo');
const promptfooBin = join(promptfooDir, JSON.parse(readFileSync(join(promptfooDir, 'package.json'), 'utf8')).bin.promptfoo);
const extra = process.argv.slice(2);

let failed = false;
for (const suite of ['routing', 'behavioral']) {
  console.log(`\n=== ${suite} ===`);
  const r = spawnSync(
    process.execPath,
    [promptfooBin, 'eval', '-c', `${suite}/promptfooconfig.yaml`, '--no-cache', '-o', `results/${suite}.json`, ...extra],
    { cwd: here, stdio: 'inherit' },
  );
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
