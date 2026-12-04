#!/usr/bin/env node
// No-LLM checks for the eval case files: valid YAML, unique ids, known skill
// names, and per-skill routing coverage. Runs in CI.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { matchesSkill } from './lib/asserts.mjs';
import { EVALS_DIR, listDecoySkills, listRepoSkills } from './lib/sandbox.mjs';

const MIN_ROUTING_CASES_PER_APP_SKILL = 3;
const errors = [];
const repoSkills = listRepoSkills();
const knownSkills = new Set([...repoSkills, ...listDecoySkills()]);

const load = (rel) => yaml.load(readFileSync(join(EVALS_DIR, rel), 'utf8'));

function checkSkillList(where, list, { patterns = false } = {}) {
  if (list === undefined) return;
  if (!Array.isArray(list)) return errors.push(`${where}: expected a list`);
  for (const name of list) {
    const ok = patterns && name.endsWith('*') ? [...knownSkills].some((s) => matchesSkill(name, s)) : knownSkills.has(name);
    if (!ok) errors.push(`${where}: unknown skill "${name}"`);
  }
}

function checkUniqueDescriptions(file, cases) {
  const seen = new Set();
  for (const c of cases) {
    if (typeof c.description !== 'string' || !c.description) errors.push(`${file}: case without description`);
    else if (seen.has(c.description)) errors.push(`${file}: duplicate description "${c.description}"`);
    seen.add(c.description);
    if (typeof c.vars?.task !== 'string' || !c.vars.task.trim()) errors.push(`${file}: "${c.description}" has no vars.task`);
  }
}

for (const config of ['routing/promptfooconfig.yaml', 'behavioral/promptfooconfig.yaml']) {
  const parsed = load(config);
  if (!parsed?.tests || !parsed?.providers) errors.push(`${config}: missing tests or providers`);
}

const routing = load('routing/cases.yaml');
if (!Array.isArray(routing) || routing.length === 0) errors.push('routing/cases.yaml: expected a non-empty list');
else {
  checkUniqueDescriptions('routing/cases.yaml', routing);
  const coverage = Object.fromEntries(repoSkills.map((s) => [s, 0]));
  for (const c of routing) {
    const where = `routing/cases.yaml "${c.description}"`;
    const m = c.metadata ?? {};
    checkSkillList(`${where} require`, m.require);
    checkSkillList(`${where} allow`, m.allow);
    checkSkillList(`${where} forbid`, m.forbid, { patterns: true });
    if (!m.require?.length && !m.forbid?.length) errors.push(`${where}: needs require or forbid`);
    if (m.tags?.includes('single-app')) for (const s of m.require ?? []) if (s in coverage) coverage[s] += 1;
  }
  for (const [skill, count] of Object.entries(coverage)) {
    if (skill !== 'firefly-studio' && count < MIN_ROUTING_CASES_PER_APP_SKILL) {
      errors.push(`routing/cases.yaml: ${skill} has ${count} single-app cases (need ${MIN_ROUTING_CASES_PER_APP_SKILL})`);
    }
  }
}

const behavioral = load('behavioral/scenarios.yaml');
if (!Array.isArray(behavioral) || behavioral.length === 0) errors.push('behavioral/scenarios.yaml: expected a non-empty list');
else {
  checkUniqueDescriptions('behavioral/scenarios.yaml', behavioral);
  for (const c of behavioral) {
    const where = `behavioral/scenarios.yaml "${c.description}"`;
    const asserts = c.assert ?? [];
    if (!asserts.some((a) => a.type === 'llm-rubric')) errors.push(`${where}: needs an llm-rubric assertion`);
    const loaded = asserts.find((a) => String(a.value).endsWith(':skillsLoaded'));
    if (!loaded) errors.push(`${where}: needs a skillsLoaded assertion`);
    else checkSkillList(`${where} skillsLoaded`, loaded.config?.require);
  }
}

if (errors.length) {
  console.error(`${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK: ${routing.length} routing cases, ${behavioral.length} behavioral scenarios, ${knownSkills.size} known skills.`);
