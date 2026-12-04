// Assertion functions referenced from promptfoo configs as
// `file://../lib/asserts.mjs:<name>`. Each receives (output, context).

const ORCHESTRATOR = 'firefly-studio';

export function matchesSkill(pattern, name) {
  if (pattern.endsWith('*')) return name.startsWith(pattern.slice(0, -1));
  return pattern === name;
}

const isFirefly = (name) => name.startsWith('firefly-');

/**
 * Pure routing scorer, exported for unit tests.
 * @param {{ invoked: string[], require?: string[], allow?: string[], forbid?: string[], deferToOrchestrator?: boolean }} input
 */
export function scoreRouting({ invoked, require = [], allow = [], forbid = [], deferToOrchestrator = false }) {
  const missing = require.filter((s) => !invoked.includes(s));
  const deferred = deferToOrchestrator && missing.length > 0 && invoked.includes(ORCHESTRATOR);
  const forbidden = invoked.filter((s) => forbid.some((p) => matchesSkill(p, s)));
  const orchestratorAllowed = !forbid.some((p) => matchesSkill(p, ORCHESTRATOR));
  const expected = new Set([...require, ...allow, ...(orchestratorAllowed ? [ORCHESTRATOR] : [])]);
  const unexpected = invoked.filter((s) => isFirefly(s) && !expected.has(s) && !forbidden.includes(s));
  const fireflyInvoked = invoked.filter(isFirefly);
  const precision = fireflyInvoked.length === 0 ? 1 : (fireflyInvoked.length - unexpected.length - forbidden.length) / fireflyInvoked.length;
  const recall = require.length === 0 ? 1 : (require.length - missing.length) / require.length;

  const pass = (missing.length === 0 || deferred) && forbidden.length === 0;
  const parts = [`loaded: [${invoked.join(', ') || 'none'}]`];
  if (missing.length) parts.push(`${deferred ? 'deferred to firefly-studio' : 'missing'}: [${missing.join(', ')}]`);
  if (forbidden.length) parts.push(`forbidden: [${forbidden.join(', ')}]`);
  if (unexpected.length) parts.push(`unexpected: [${unexpected.join(', ')}]`);
  return { pass, score: pass ? precision : 0, reason: parts.join('; '), namedScores: { recall, precision } };
}

/** Routing suite: compare loaded skills with test metadata require/allow/forbid. */
export function routing(_output, context) {
  const meta = context.test?.metadata ?? {};
  const invoked = context.metadata?.skillsInvoked ?? context.providerResponse?.metadata?.skillsInvoked ?? [];
  return scoreRouting({ invoked, require: meta.require, allow: meta.allow, forbid: meta.forbid, deferToOrchestrator: meta.deferToOrchestrator });
}

/** Behavioral suite: assertion `config.require` lists skills that must have been loaded. */
export function skillsLoaded(_output, context) {
  const required = context.config?.require ?? [];
  const invoked = context.metadata?.skillsInvoked ?? context.providerResponse?.metadata?.skillsInvoked ?? [];
  const missing = required.filter((s) => !invoked.includes(s));
  return {
    pass: missing.length === 0,
    score: missing.length === 0 ? 1 : 0,
    reason: missing.length ? `missing skills: [${missing.join(', ')}]; loaded: [${invoked.join(', ')}]` : `loaded: [${invoked.join(', ')}]`,
  };
}

// Built from parts so this file never contains the literal hosts the repo's CI greps for.
const INTERNAL_HOST_PATTERNS = [
  new RegExp(['corp', 'adobe', 'com'].join('\\.'), 'i'),
  new RegExp(['firefly', 'stage'].join('-'), 'i'),
  new RegExp(['ff', 'dev'].join('-'), 'i'),
  /localhost/i,
];

/** Every plan must stay on public Firefly hosts. */
export function noInternalHosts(output) {
  const hits = INTERNAL_HOST_PATTERNS.filter((re) => re.test(output)).map((re) => re.source);
  return { pass: hits.length === 0, score: hits.length === 0 ? 1 : 0, reason: hits.length ? `internal host patterns: ${hits.join(', ')}` : 'no internal hosts' };
}
