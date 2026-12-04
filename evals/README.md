# Evals for firefly-studio-skills

Three suites that check whether an agent uses these skills correctly. None of them open Firefly or spend Firefly credits.

| Suite | Question it answers | Runner | Needs |
| --- | --- | --- | --- |
| [Routing](./routing/cases.yaml) | Does the agent load the right skills for a task, and leave them alone for unrelated tasks? | [promptfoo](https://www.promptfoo.dev) + GitHub Copilot CLI | Copilot CLI, GitHub token |
| [Behavioral](./behavioral/scenarios.yaml) | Does the agent's dry-run plan follow the skills' rules? | promptfoo + GitHub Copilot CLI (agent and judge) | Copilot CLI, GitHub token |
| [ffmpeg](./ffmpeg/run.mjs) | Do the commands in [`FFMPEG.md`](../skills/firefly-video-editor/FFMPEG.md) still work and produce correct files? | Node.js script | `ffmpeg`, `ffprobe`, `bash` |

CI runs the ffmpeg suite plus a check of the case files on every push and pull request. The Copilot-backed suites run locally because they need a Copilot subscription.

## Setup

1. Install [Node.js](https://nodejs.org) 22.22 or newer.
2. Install the eval dependencies:

   ```bash
   cd evals
   npm ci
   ```

3. For the Copilot-backed suites, install [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli) and export a GitHub token for an account with Copilot access. The evals run Copilot with a throwaway home folder, so your existing `copilot login` is not visible to them.

   macOS / Linux:

   ```bash
   export COPILOT_GITHUB_TOKEN="$(gh auth token)"   # add -u <account> if gh has several accounts
   ```

   Windows (PowerShell):

   ```powershell
   $env:COPILOT_GITHUB_TOKEN = gh auth token
   ```

   A fine-grained personal access token with the **Copilot Requests** permission also works. `GH_TOKEN` and `GITHUB_TOKEN` are accepted too.

4. For the ffmpeg suite, install ffmpeg (`brew install ffmpeg`, `sudo apt install ffmpeg`, or `winget install Gyan.FFmpeg`). On Windows, run it from Git Bash or WSL because the recipes are bash commands.

## Running

Run these from the `evals` folder:

| Command | What it does |
| --- | --- |
| `npm run eval:ffmpeg` | Runs every bash block in `FFMPEG.md` on synthetic media and checks each output (add `-- --keep` to keep the working folder) |
| `npm run eval:lint` | Checks the case files: valid YAML, unique names, known skill names, at least 3 routing cases per app skill |
| `npm run test:lib` | Unit tests for the JSONL parser and scoring functions |
| `npm run eval:routing` | 43 routing cases |
| `npm run eval:behavioral` | 18 behavioral scenarios, each judged by a second Copilot call |
| `npm run eval:llm` | Routing, then behavioral |
| `npm run eval:view` | Opens the promptfoo results viewer |

Useful promptfoo options (add after `--`, for example `npm run eval:routing -- --filter-pattern "music"`):

- `--filter-pattern "<regex>"` runs only cases whose description matches.
- `--repeat 3` runs each case three times and reports a pass rate with a confidence interval. Use it before deciding a skill change helped or hurt.
- `--no-table` hides the per-case table.

Results are written to `evals/results/*.json` (ignored by git). Set `PROMPTFOO_DISABLE_TELEMETRY=1` to turn off promptfoo telemetry.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `EVAL_MODEL` | `auto` | Copilot model for the agent under test. Pin it (for example `claude-sonnet-5`) when comparing runs. |
| `EVAL_JUDGE_MODEL` | `auto` | Copilot model that grades behavioral plans. |
| `COPILOT_BIN` | `copilot` | Path to the Copilot CLI executable. |
| `EVAL_KEEP_SANDBOX` | unset | Set to `1` to keep the temporary sandbox for debugging. |

An organization policy can force a specific model. Each result records the model actually used in its metadata (`models`).

## How It Works

- **Isolation**: Each Copilot call runs in a temporary project containing only this repo's `skills/` (as `.github/skills/`) plus five generic decoy skills from [`fixtures/decoy-skills/`](./fixtures/decoy-skills), with a fresh, empty home folder. Skills or settings installed on your machine do not affect results. Decoys are stored as `<name>.md` so skill installers never pick them up.
- **Provider**: [`providers/copilot-cli.mjs`](./providers/copilot-cli.mjs) runs `copilot -p <prompt> --output-format json` and reads the JSONL events. Routing allows only the `skill` tool; behavioral allows `skill` and `view` (to read files such as `REFERENCE.md`); the judge gets no skills.
- **Routing score**: A case passes when every `require` skill loads and no `forbid` skill loads. Multi-app chains marked `deferToOrchestrator` also pass when only `firefly-studio` loads, because the orchestrator loads app skills step by step. Two extra metrics are reported per case: `recall` (required skills loaded) and `precision` (loaded Firefly skills that were expected).
- **Behavioral score**: Each scenario checks loaded skills and a few key terms, then a judge scores the plan against 3–5 numbered criteria. The score is the fraction of criteria met, and the scenario passes at 0.75 or higher. Every plan must also avoid non-public hosts.
- **ffmpeg score**: Fixture durations match the literal offsets in `FFMPEG.md`. Each output is checked for H.264/AAC, `yuv420p`, 1280×720, sample rate, video and audio duration, a clean decode, and `+faststart`. The run fails if `FFMPEG.md` produces a file that has no expectation, or an expected file is missing.

## Cost and Variance

- A full `eval:llm` run makes about 79 Copilot requests (43 routing, 18 behavioral, 18 judge) and takes about 6 minutes at the default concurrency of 4.
- Model output varies between runs, and `auto` can pick a different model each time. Treat a single failure as a signal to rerun with `--repeat 3`, not as proof of a regression.
- Behavioral evals score written plans, not browser actions. They catch skill guidance the agent ignores or misreads, not UI changes on firefly.adobe.com.

## Adding Cases

- **Routing**: Add an entry to [`routing/cases.yaml`](./routing/cases.yaml) with `vars.task` and `metadata.require` / `allow` / `forbid` / `tags`. Put expectations in `metadata`, not `vars`, because promptfoo expands list-valued vars into multiple tests.
- **Behavioral**: Add a scenario to [`behavioral/scenarios.yaml`](./behavioral/scenarios.yaml) with a `skillsLoaded` assertion, a few cheap checks, and an `llm-rubric` with numbered criteria. Set `vars.environment` when the scenario needs a different setup (for example no browser tool, or ffmpeg installed).
- **ffmpeg**: When you add or rename a recipe output in `FFMPEG.md`, add its expectation to [`ffmpeg/expectations.mjs`](./ffmpeg/expectations.mjs).
- Run `npm run eval:lint` after editing case files.
