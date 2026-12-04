import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { noInternalHosts, scoreRouting } from './asserts.mjs';
import { parseCopilotJsonl } from './parse-jsonl.mjs';

test('parseCopilotJsonl extracts final answer, unique skills, tools, and usage', () => {
  const jsonl = readFileSync(new URL('../fixtures/copilot-jsonl/routing-sample.jsonl', import.meta.url), 'utf8');
  const parsed = parseCopilotJsonl(jsonl);
  assert.equal(parsed.finalText, 'Loaded: `firefly-video-generate`.');
  assert.deepEqual(parsed.skillsInvoked, ['firefly-video-generate']);
  assert.deepEqual(parsed.toolCalls.map((c) => c.name), ['skill', 'view', 'skill']);
  assert.deepEqual(parsed.models, ['example-model']);
  assert.equal(parsed.premiumRequests, 1);
});

test('scoreRouting passes when required skills load and the orchestrator is extra', () => {
  const r = scoreRouting({ invoked: ['firefly-studio', 'firefly-video-generate'], require: ['firefly-video-generate'] });
  assert.equal(r.pass, true);
  assert.equal(r.namedScores.precision, 1);
});

test('scoreRouting fails on a missing required skill', () => {
  const r = scoreRouting({ invoked: ['firefly-image-generate'], require: ['firefly-video-generate'] });
  assert.equal(r.pass, false);
  assert.match(r.reason, /missing: \[firefly-video-generate\]/);
});

test('scoreRouting fails when a forbidden wildcard skill loads, including the orchestrator', () => {
  const r = scoreRouting({ invoked: ['git-commit', 'firefly-studio'], require: ['git-commit'], forbid: ['firefly-*'] });
  assert.equal(r.pass, false);
  assert.match(r.reason, /forbidden: \[firefly-studio\]/);
});

test('scoreRouting keeps passing but lowers precision for unexpected Firefly skills', () => {
  const r = scoreRouting({ invoked: ['firefly-music-generate', 'firefly-image-editor'], require: ['firefly-music-generate'] });
  assert.equal(r.pass, true);
  assert.equal(r.namedScores.precision, 0.5);
  assert.match(r.reason, /unexpected: \[firefly-image-editor\]/);
});

test('scoreRouting lets a chain defer app skills to the orchestrator but reports recall', () => {
  const input = { invoked: ['firefly-studio'], require: ['firefly-image-generate', 'firefly-video-generate'] };
  assert.equal(scoreRouting(input).pass, false);
  const deferred = scoreRouting({ ...input, deferToOrchestrator: true });
  assert.equal(deferred.pass, true);
  assert.equal(deferred.namedScores.recall, 0);
  assert.match(deferred.reason, /deferred to firefly-studio/);
});

test('noInternalHosts flags non-public hosts and allows production', () => {
  assert.equal(noInternalHosts('Open https://firefly.adobe.com/image-generate').pass, true);
  assert.equal(noInternalHosts(`Open https://firefly-${'stage'}.example/x`).pass, false);
});
