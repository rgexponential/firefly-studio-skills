// Builds an isolated Copilot CLI sandbox so eval results don't depend on the
// skills, plugins, or config installed on the machine running them.
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const EVALS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO_DIR = resolve(EVALS_DIR, '..');
export const SKILLS_DIR = join(REPO_DIR, 'skills');
const DECOYS_DIR = join(EVALS_DIR, 'fixtures', 'decoy-skills');

let sandbox = null;
let homeCounter = 0;

export function listRepoSkills() {
  return readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(SKILLS_DIR, d.name, 'SKILL.md')))
    .map((d) => d.name)
    .sort();
}

// Decoys are stored as <name>.md (not <name>/SKILL.md) so skill installers never ship them.
export function listDecoySkills() {
  return readdirSync(DECOYS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => basename(f, '.md'))
    .sort();
}

function build() {
  const root = mkdtempSync(join(tmpdir(), 'firefly-skills-evals-'));
  const project = join(root, 'project');
  const projectSkills = join(project, '.github', 'skills');
  const judgeProject = join(root, 'judge');
  mkdirSync(projectSkills, { recursive: true });
  mkdirSync(judgeProject, { recursive: true });

  for (const name of listRepoSkills()) {
    cpSync(join(SKILLS_DIR, name), join(projectSkills, name), { recursive: true });
  }
  for (const name of listDecoySkills()) {
    mkdirSync(join(projectSkills, name), { recursive: true });
    writeFileSync(join(projectSkills, name, 'SKILL.md'), readFileSync(join(DECOYS_DIR, `${name}.md`)));
  }

  const keep = process.env.EVAL_KEEP_SANDBOX === '1';
  if (!keep) {
    process.once('exit', () => rmSync(root, { recursive: true, force: true }));
  }
  return { root, project, judgeProject };
}

/** Returns the shared sandbox, creating it on first use. */
export function getSandbox() {
  sandbox ??= build();
  return sandbox;
}

/** A fresh, empty home directory per Copilot process so concurrent runs never share state. */
export function newIsolatedHome() {
  const home = join(getSandbox().root, 'homes', String(++homeCounter));
  mkdirSync(join(home, '.copilot'), { recursive: true });
  return home;
}
