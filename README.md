# Firefly Studio Skills

[![Validate Skills](https://github.com/rgexponential/firefly-studio-skills/actions/workflows/validate.yml/badge.svg)](https://github.com/rgexponential/firefly-studio-skills/actions/workflows/validate.yml)
[![Release](https://img.shields.io/github/v/tag/rgexponential/firefly-studio-skills?label=release)](https://github.com/rgexponential/firefly-studio-skills/tags)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A modular, open collection of [Agent Skills](https://agentskills.io) and an operator agent profile for driving **Adobe Firefly** (`https://firefly.adobe.com`) in a browser to complete single-app and multi-app creative workflows.

Maintained by **[@rgexponential](https://github.com/rgexponential)** · Works on **macOS**, **Linux**, and **Windows** with **Claude Code**, **GitHub Copilot (VS Code & CLI)**, **OpenAI Codex**, **OpenCode**, **Cursor**, and any agent supporting the open `SKILL.md` standard.

## How It Works

Every asset generated or edited in Firefly is saved automatically in **Generation history**, so your agent can chain apps without downloading and re-uploading intermediate files:

```mermaid
flowchart LR
  P["Creative Brief"] --> O["firefly-studio<br/>(Orchestrator)"]
  O --> IG["/image-generate<br/>Image Generate"]
  IG --> IE["/image-editor<br/>Image Editor"]
  IE --> VG["/video-generate<br/>Video Generate"]
  O --> EL["Elements<br/>@Characters / Objects"]
  EL -.-> IG
  EL -.-> VG
  O --> MU["/generate/music<br/>Music"]
  O --> SP["/generate/speech<br/>Speech"]
  O --> FX["/generate/sound-effects<br/>Sound Effects"]
  VG --> GH[("Generation History")]
  MU --> GH
  SP --> GH
  FX --> GH
  GH --> TL["/timeline<br/>Video Editor & Export"]
```

> **Tip:** Want to embed a recorded screen capture of your own workflow? Drop a 20-second `docs/demo.gif` into the repo and reference it here (`![Firefly Studio Skills Demo](./docs/demo.gif)`).

## What's Included

| Skill | Surface / Route | Purpose |
| --- | --- | --- |
| [`firefly-studio`](./skills/firefly-studio/SKILL.md) | `https://firefly.adobe.com/` | Entry point, app routing, interactive sign-in handoff, credit safety, Generation history handoffs, and multi-app orchestration |
| [`firefly-image-generate`](./skills/firefly-image-generate/SKILL.md) | `/image-generate` | Text-to-image, models, aspect ratios, references, Elements (`@`-mentions), history/grid review |
| [`firefly-video-generate`](./skills/firefly-video-generate/SKILL.md) | `/video-generate` | Text-to-video and image-to-video, First/Last frames, motion controls |
| [`firefly-image-editor`](./skills/firefly-image-editor/SKILL.md) | `/image-editor` | Prompt editing, Generative Fill, Remove, Expand, Remove Background, Crop & Rotate, Relight, Adjustments |
| [`firefly-video-editor`](./skills/firefly-video-editor/SKILL.md) | `/timeline`, Clip Editor & local ffmpeg | Multi-track timeline assembly/export, generative clip editing (Prompt, Frames, Upscale), and basic local assembly with ffmpeg when installed ([recipes](./skills/firefly-video-editor/FFMPEG.md)) |
| [`firefly-elements`](./skills/firefly-elements/SKILL.md) | Elements panel & `@`-mentions | Create, search, filter, and reference reusable Characters, Locations, and Objects |
| [`firefly-music-generate`](./skills/firefly-music-generate/SKILL.md) | `/generate/music` | Text-to-music prompts, Vibe/Style/Purpose tags, duration controls, video sync |
| [`firefly-speech-generate`](./skills/firefly-speech-generate/SKILL.md) | `/generate/speech` | Text-to-speech scripts, `[tone]` tags, model/language/voice selection, speed & delivery sliders |
| [`firefly-sound-effects`](./skills/firefly-sound-effects/SKILL.md) | `/generate/sound-effects` | Text-to-sound-effects, duration control, optional video sync |

Also included:

- [`agents/firefly-studio-operator.agent.md`](./agents/firefly-studio-operator.agent.md) — optional dedicated operator agent profile.
- [`skills/firefly-studio/REFERENCE.md`](./skills/firefly-studio/REFERENCE.md) — browser UI reference (Shadow DOM, portaled pickers, readiness checks).
- [`skills/firefly-studio/EXAMPLES.md`](./skills/firefly-studio/EXAMPLES.md) — multi-app creative workflow recipes.
- [`evals/`](./evals/README.md) — routing, behavioral, and ffmpeg evals for the skills (not installed into harnesses).

## Quick Install

### Option 1: Universal CLI (`npx skills`)

Installs into Claude Code, GitHub Copilot, Codex, OpenCode, Cursor, and more in one command:

```bash
npx skills add rgexponential/firefly-studio-skills
```

### Option 2: Bundled Installer Script (`install.sh` / `install.ps1`)

Clone this repo (or pin a tag from [Releases](https://github.com/rgexponential/firefly-studio-skills/releases), e.g. `v0.0.2`) and run the installer for your OS:

#### macOS / Linux

```bash
git clone https://github.com/rgexponential/firefly-studio-skills.git
# Or pin a specific release:
# git clone --branch v0.0.2 https://github.com/rgexponential/firefly-studio-skills.git
cd firefly-studio-skills

# Check prerequisites (Node/npx, browser profile) and installed harnesses
./install.sh --doctor

# Install for a specific harness (claude | copilot | codex | opencode | cursor | agents | all)
./install.sh --target claude
./install.sh --target copilot
./install.sh --target codex
./install.sh --target opencode
./install.sh --target cursor

# Optional: symlink instead of copying (updates automatically on git pull)
./install.sh --target all --symlink

# Optional: install into the current project instead of user home
./install.sh --target copilot --scope project
```

#### Windows (PowerShell)

```powershell
git clone https://github.com/rgexponential/firefly-studio-skills.git
# Or pin a specific release:
# git clone --branch v0.0.2 https://github.com/rgexponential/firefly-studio-skills.git
cd firefly-studio-skills

# Check prerequisites (Node/npx, browser profile) and installed harnesses
.\install.ps1 -Doctor

# Install for a specific harness (claude | copilot | codex | opencode | cursor | agents | all)
.\install.ps1 -Target claude
.\install.ps1 -Target copilot
.\install.ps1 -Target codex
.\install.ps1 -Target opencode
.\install.ps1 -Target cursor

# Optional: install into the current project instead of user home
.\install.ps1 -Target copilot -Scope project

# Optional: uninstall
.\install.ps1 -Target all -Uninstall
```

> **Windows execution policy note:** If PowerShell blocks local scripts, run once for the current session: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`.

### Option 3: Claude Code Plugin Marketplace

Inside Claude Code:

```text
/plugin marketplace add rgexponential/firefly-studio-skills
/plugin install firefly-studio-skills
```

### Option 4: Manual Copy by Harness

| Harness | macOS / Linux (User) | Windows (User) | Project-level Skills Path | Optional Agent Path |
| --- | --- | --- | --- | --- |
| **Claude Code** | `~/.claude/skills/` | `%USERPROFILE%\.claude\skills\` | `.claude/skills/` | `.claude/agents/` |
| **GitHub Copilot** | `~/.agents/skills/` | `%USERPROFILE%\.agents\skills\` | `.github/skills/` | `.github/agents/` |
| **OpenAI Codex** | `~/.codex/skills/` | `%USERPROFILE%\.codex\skills\` | `.agents/skills/` | — |
| **OpenCode** | `~/.config/opencode/skills/` | `%USERPROFILE%\.config\opencode\skills\` | `.opencode/skills/` | — |
| **Cursor** | `~/.cursor/skills/` | `%USERPROFILE%\.cursor\skills\` | `.cursor/skills/` | — |

Copy `skills/firefly-*` into the skills directory for your harness.

## Updating Installed Skills

Firefly's web UI evolves, so pull skill updates regularly. Updating only replaces skill files — your browser profile and Firefly sign-in are untouched. Run the update for the method you installed with, then **restart your agent session** so the harness reloads the skills.

| Installed with | macOS / Linux | Windows (PowerShell) |
| --- | --- | --- |
| `npx skills` | `npx skills update` | `npx skills update` |
| `install.sh` / `install.ps1` (copy) | `cd firefly-studio-skills && git pull && ./install.sh --target all` | `cd firefly-studio-skills; git pull; .\install.ps1 -Target all` |
| `install.sh --symlink` | `cd firefly-studio-skills && git pull` | — |
| Claude Code plugin | `claude plugin marketplace update firefly-studio-skills && claude plugin update firefly-studio-skills@firefly-studio-skills` | same command |
| Manual copy | Delete the old `firefly-*` skill folders, then copy the new `skills/firefly-*` | same |

Notes:

- **`npx skills`**: add `-g` to update user-level (global) installs only, `-p` for project installs only, or `-y` to skip the scope prompt.
- **Installer scripts**: re-run with the **same** `--target` / `--scope` (or `-Target` / `-Scope`) you originally used; existing Firefly skills are replaced in place. Use `./install.sh --doctor` (or `.\install.ps1 -Doctor`) to see where they are installed.
- **Pinned release**: switch tags, then re-run the installer:

  ```bash
  git fetch --tags && git checkout <tag>   # e.g. v0.0.2
  ./install.sh --target all
  ```

- **Claude Code plugin**: you can also run `/plugin` inside Claude Code and update from the **Installed** tab. Restart Claude Code to apply.

## Browser Setup (Required)

These skills drive Adobe Firefly in a real browser so your agent can inspect the live UI, pick from Generation history, and respect your Adobe account session.

1. **VS Code / GitHub Copilot**: Built-in browser tools work immediately on macOS, Linux, and Windows with no extra MCP setup.
2. **Playwright MCP (works in Claude Code, Copilot CLI, Codex, OpenCode, Cursor)**: Configure Playwright MCP with a persistent `--user-data-dir` so you **only sign in to Adobe once** across sessions. Requires Node.js 18+ (`node --version`).

> **Automatic check:** Before any Firefly task, the skills verify that a browser-control tool is connected. If none is found, the agent stops and shows the setup instructions for your harness and OS for **you to perform manually**. The skills do not install browser dependencies, edit agent/MCP configuration, or start supporting services. After setup, restart your agent session so the MCP server loads.
>
> **Paths in JSON/TOML:** Config files do not expand `~` or `$HOME`. Use an absolute path — `/Users/<you>/...` on macOS, `/home/<you>/...` on Linux, `C:\\Users\\<you>\\...` on Windows (backslashes escaped inside JSON/TOML strings).

### Claude Code

macOS / Linux:

```bash
claude mcp add -s user playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"
```

Windows (PowerShell):

```powershell
claude mcp add -s user playwright -- cmd /c npx -y @playwright/mcp@latest --user-data-dir "$env:USERPROFILE\.firefly-browser-profile"
```

### GitHub Copilot CLI

macOS / Linux:

```bash
copilot mcp add playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"
```

Windows (PowerShell):

```powershell
copilot mcp add playwright -- cmd /c npx -y @playwright/mcp@latest --user-data-dir "$env:USERPROFILE\.firefly-browser-profile"
```

### VS Code / Cursor / Generic MCP JSON

VS Code can also add it from a terminal: `code --add-mcp '{"name":"playwright","command":"npx","args":["-y","@playwright/mcp@latest","--user-data-dir","/Users/<you>/.firefly-browser-profile"]}'`.

macOS / Linux:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest", "--user-data-dir", "/Users/<you>/.firefly-browser-profile"]
    }
  }
}
```

Windows (`C:\\Users\\<you>\\.firefly-browser-profile`):

```json
{
  "mcpServers": {
    "playwright": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "@playwright/mcp@latest", "--user-data-dir", "C:\\Users\\<you>\\.firefly-browser-profile"]
    }
  }
}
```

### OpenAI Codex (`~/.codex/config.toml` or `%USERPROFILE%\.codex\config.toml`)

CLI shortcut: `codex mcp add playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"`. Or edit the config file directly.

macOS / Linux:

```toml
[mcp_servers.playwright]
command = "npx"
args = ["-y", "@playwright/mcp@latest", "--user-data-dir", "/Users/<you>/.firefly-browser-profile"]
```

Windows:

```toml
[mcp_servers.playwright]
command = "cmd"
args = ["/c", "npx", "-y", "@playwright/mcp@latest", "--user-data-dir", "C:\\Users\\<you>\\.firefly-browser-profile"]
```

### OpenCode (`opencode.json`)

macOS / Linux:

```json
{
  "mcp": {
    "playwright": {
      "type": "local",
      "command": ["npx", "-y", "@playwright/mcp@latest", "--user-data-dir", "/Users/<you>/.firefly-browser-profile"]
    }
  }
}
```

Windows:

```json
{
  "mcp": {
    "playwright": {
      "type": "local",
      "command": ["cmd", "/c", "npx", "-y", "@playwright/mcp@latest", "--user-data-dir", "C:\\Users\\<you>\\.firefly-browser-profile"]
    }
  }
}
```

## Optional: Local Assembly with ffmpeg

If [ffmpeg](https://ffmpeg.org/download.html) is installed and your agent has a shell tool, the skills use it for **basic** assembly — joining clips, still image or slideshow + audio, adding or mixing music, voiceover, and sound effects (with ducking), trims, fades, and loudness normalization. **Advanced** edits (multi-track layouts, styled titles, results you want to keep editable in Firefly) use the Firefly Timeline. Without ffmpeg, everything goes through the Timeline.

| OS | Install | Check |
| --- | --- | --- |
| macOS | `brew install ffmpeg` | `./install.sh --doctor` |
| Debian / Ubuntu | `sudo apt install ffmpeg` | `./install.sh --doctor` |
| Windows | `winget install Gyan.FFmpeg` (then open a new terminal) | `.\install.ps1 -Doctor` |

The agent never installs ffmpeg without asking. Local assembly downloads the needed assets from Firefly; the assembled file is saved locally and is **not** added to Firefly Generation history.

## First-Run Verification

1. **Check the browser connection**: Ask your agent: *"Check that you can control a browser for Adobe Firefly."* If it can't, it shows the setup instructions for your harness for you to perform manually, then restart the agent session.
2. **Sign in once**: Ask your agent: *"Open `https://firefly.adobe.com/image-generate` and check if I'm signed in."* If Firefly shows a **Sign in** button or Adobe sign-in screen, sign in interactively in the browser window — these skills never ask for, store, or type passwords.
3. **Run a zero-credit smoke test**: *"In Firefly Image Generate, type 'Sunlit glass greenhouse' into the prompt box, verify the Generate button enables, then click Clear all."*
4. **Run a real creative workflow**:
   - *"Generate a cinematic 16:9 hero image of a sunlit glass greenhouse in Firefly, refine it in Image Editor, animate it in Video Generate using Generation history, and score it with a 30-second acoustic track in Music."*
   - *"Create a reusable Character Element from my latest generated portrait, then generate 3 consistent storyboard frames using `@`-mentions."*
   - *"Open Firefly Timeline and assemble my latest generated video, music track, and voiceover from Generation history."*
   - *"Join my last three generated clips into one vertical video with my latest music track underneath, using ffmpeg if it's installed."*

## Configuration & Extensibility

- **Custom Base URL**: Defaults to `https://firefly.adobe.com`. Set `FIREFLY_BASE_URL` or pass a URL in your prompt to target another deployment.
- **Generation History First**: All assets generated or edited in Firefly are automatically stored in **Generation history** and can be picked directly across apps without downloading and re-uploading.
- **Downloads Land in Your Working Directory**: When you ask for local files, the agent saves every download into the directory the agent session runs in and reports each absolute path. Playwright MCP first saves downloads to `.playwright-mcp/` in your workspace (or its `--output-dir`); other browsers use your Downloads folder. The agent moves the files from there. Add `.playwright-mcp/` to your project's `.gitignore` if you don't want those copies tracked.
- **Adding More Firefly Apps**: Add a new `skills/firefly-<app>/SKILL.md` folder and register its route in [`skills/firefly-studio/SKILL.md`](./skills/firefly-studio/SKILL.md).

## Troubleshooting

- **Prompted to sign in repeatedly**: Ensure your Playwright MCP config includes `--user-data-dir` with an **absolute** profile path (see [Browser Setup](#browser-setup-required)) so cookies persist between sessions.
- **Agent reports no browser tool**: Manually add Playwright MCP for your harness (see [Browser Setup](#browser-setup-required)), then restart the agent session. Run `./install.sh --doctor` (or `.\install.ps1 -Doctor`) to confirm Node.js/`npx` are available.
- **Elements button or `@`-mentions not visible**: Switch to a model that supports Element references first — Elements controls hide when the active model does not support them.
- **Downloaded file not in the working directory**: Check `.playwright-mcp/` in your workspace and your Downloads folder. If the agent had no shell or run-code tool it cannot move files and will tell you where the browser saved them.
- **Timeline shows "Try sign-in again"**: `/timeline` requires an active signed-in Adobe session; sign in interactively and refresh the tab.
- **Credit usage**: The orchestrator confirms before large multi-step batches and never loops retries on failed generations.

## Evals

The [`evals/`](./evals/README.md) folder measures whether agents use these skills correctly:

| Suite | What it checks | Needs | Runs in CI |
| --- | --- | --- | --- |
| Routing | Which skills the agent loads for 43 prompts, including multi-app chains and unrelated decoy tasks | GitHub Copilot CLI + token | No |
| Behavioral | 21 dry-run plans scored for the skills' rules (task-appropriate model & quality selection, Generation history hand-off, browser preflight, ffmpeg vs Timeline, downloads to the working directory, and more) | GitHub Copilot CLI + token | No |
| ffmpeg | Runs every command in [`FFMPEG.md`](./skills/firefly-video-editor/FFMPEG.md) on synthetic media and checks the outputs with `ffprobe` | `ffmpeg`, `bash` | Yes |

Nothing in `evals/` touches Firefly or spends Firefly credits. See [evals/README.md](./evals/README.md) for setup and commands.

## Maintainer & License

Maintained by **[@rgexponential](https://github.com/rgexponential)** · Licensed under [MIT](./LICENSE).

### Release Checklist (Maintainers)

1. Bump `version` in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` — Claude Code plugin users only receive updates when this version changes.
2. Run the evals (`cd evals && npm run eval:ffmpeg && npm run eval:llm`) and compare pass rates with the previous release.
3. Commit, then tag and publish: `git tag -a vX.Y.Z -m "..." && git push origin main vX.Y.Z && gh release create vX.Y.Z --generate-notes`.
