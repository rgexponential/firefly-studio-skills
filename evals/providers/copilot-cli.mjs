// promptfoo custom provider that runs GitHub Copilot CLI non-interactively
// (`copilot -p --output-format json`) inside an isolated sandbox.
//
// config.mode:
//   routing     – agent may only load skills; scores which skills it loads
//   behavioral  – agent may load skills and read skill files; returns its plan
//   judge       – no tools, no skills; used as the llm-rubric grader
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { parseCopilotJsonl } from '../lib/parse-jsonl.mjs';
import { getSandbox, newIsolatedHome } from '../lib/sandbox.mjs';

const MODE_TOOLS = {
  routing: ['skill'],
  behavioral: ['skill', 'view'],
  judge: ['skill'],
};
const DEFAULT_TIMEOUT_MS = { routing: 240_000, behavioral: 600_000, judge: 240_000 };
const TOKEN_VARS = ['COPILOT_GITHUB_TOKEN', 'GH_TOKEN', 'GITHUB_TOKEN'];

// Host config that would make runs non-reproducible or leak into the sandbox.
const STRIPPED_ENV = ['COPILOT_SKILLS_DIRS', 'COPILOT_MODEL', 'COPILOT_PROVIDERS_CONFIG', 'COPILOT_ALLOW_ALL', 'XDG_CONFIG_HOME', 'XDG_STATE_HOME'];

function toPromptText(prompt) {
  try {
    const parsed = JSON.parse(prompt);
    if (Array.isArray(parsed) && parsed.every((m) => m && typeof m.content === 'string')) {
      return parsed.map((m) => `${String(m.role ?? 'user').toUpperCase()}:\n${m.content}`).join('\n\n');
    }
  } catch {
    // plain text prompt
  }
  return prompt;
}

function runCopilot({ bin, args, cwd, env, timeoutMs }) {
  return new Promise((resolvePromise) => {
    const child = spawn(bin, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (error) => {
      clearTimeout(timer);
      resolvePromise({ code: -1, stdout, stderr: `${stderr}${error.message}`, timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolvePromise({ code, stdout, stderr, timedOut });
    });
  });
}

export default class CopilotCliProvider {
  constructor(options = {}) {
    this.config = options.config ?? {};
    this.mode = this.config.mode ?? 'routing';
    if (!MODE_TOOLS[this.mode]) throw new Error(`copilot-cli provider: unknown mode "${this.mode}"`);
    this.providerId = options.id ?? `copilot-cli:${this.mode}`;
  }

  id() {
    return this.providerId;
  }

  async callApi(prompt) {
    if (!TOKEN_VARS.some((v) => process.env[v])) {
      return {
        error:
          'No GitHub token for Copilot CLI. Export COPILOT_GITHUB_TOKEN (for example `export COPILOT_GITHUB_TOKEN=$(gh auth token)`); see evals/README.md.',
      };
    }

    const sandbox = getSandbox();
    const home = newIsolatedHome();
    const isJudge = this.mode === 'judge';
    const model = (isJudge ? process.env.EVAL_JUDGE_MODEL : process.env.EVAL_MODEL) || this.config.model || 'auto';
    const tools = MODE_TOOLS[this.mode];

    const args = [
      '-p',
      toPromptText(prompt),
      '--output-format',
      'json',
      '--model',
      model,
      '--available-tools',
      ...tools,
      '--allow-all-tools',
      '--no-custom-instructions',
      '--no-ask-user',
      '--disable-builtin-mcps',
      '--no-auto-update',
      '--no-color',
      '--secret-env-vars',
      TOKEN_VARS.join(','),
    ];

    const env = { ...process.env, HOME: home, USERPROFILE: home, COPILOT_HOME: join(home, '.copilot'), COPILOT_AUTO_UPDATE: 'false' };
    for (const key of STRIPPED_ENV) delete env[key];

    const started = Date.now();
    const result = await runCopilot({
      bin: process.env.COPILOT_BIN || 'copilot',
      args,
      cwd: isJudge ? sandbox.judgeProject : sandbox.project,
      env,
      timeoutMs: Number(this.config.timeoutMs) || DEFAULT_TIMEOUT_MS[this.mode],
    });
    const parsed = parseCopilotJsonl(result.stdout);
    const metadata = {
      mode: this.mode,
      skillsInvoked: parsed.skillsInvoked,
      toolCalls: parsed.toolCalls.map((c) => c.name),
      models: parsed.models,
      premiumRequests: parsed.premiumRequests,
      durationMs: Date.now() - started,
    };

    if (result.timedOut) return { error: `copilot timed out after ${Date.now() - started} ms`, metadata };
    if (result.code === -1) {
      return { error: `Could not start Copilot CLI (${result.stderr.trim()}). Install it or set COPILOT_BIN.`, metadata };
    }
    if (result.code !== 0 || (!parsed.finalText && parsed.errors.length)) {
      const detail = [...parsed.errors, result.stderr.trim()].filter(Boolean).join('\n').slice(0, 2000);
      return { error: `copilot exited with code ${result.code}: ${detail}`, metadata };
    }

    // Routing output lists loaded skills first so the promptfoo table is readable at a glance.
    const output =
      this.mode === 'routing' ? `skills: ${parsed.skillsInvoked.join(', ') || '(none)'}\n${parsed.finalText}` : parsed.finalText;
    return { output, metadata };
  }
}
