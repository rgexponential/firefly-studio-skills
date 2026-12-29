---
name: firefly-sound-effects
description: Generate sound effects in Adobe Firefly at https://firefly.adobe.com/generate/sound-effects from text prompts with optional prompt enhancement, decimal-second duration control, and Sync to video. Use when the user asks to generate sound effects (SFX), foley, or video-synced audio effects in Adobe Firefly.
---

# Firefly Sound Effects

Generate sound effects at `<base-url>/generate/sound-effects` (default `https://firefly.adobe.com/generate/sound-effects`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Navigate to `<base-url>/generate/sound-effects` (reusing an authenticated tab if open).
2. Wait until the prompt textbox, **Duration** slider, and **Generate** button are visible.
3. Optionally upload a video to **Sync to video**, enter the SFX prompt, adjust duration/enhance-prompt, click **Generate**, and download from the 4 generated variations.

## Workflow

1. **Attach a video (optional, for Sync to video)**:
   - Pick a generated video directly from **Generation history** (no download/upload needed) or click **Upload media** for an external local video, wait for the preview to load, and use the **Video progress** slider if you need to align timing.
2. **Enter the sound effects prompt** (before setting duration):
   - Focus the **Prompt** textbox, use **Clear all** (or `Control+A`/`Meta+A` + `Backspace`) to clear existing text, and enter a specific acoustic description (e.g., *"Heavy wooden door creaking open slowly in a quiet stone hallway"*).
   - Toggle **Enhance prompt** on or off if shown and requested.
3. **Set Duration** (after the prompt — the duration control is disabled until a prompt is entered):
   - Prefer the **Duration** slider (`role="slider"`, `1`–`30` seconds, default `8s`): focus the thumb and use `Home`, `End`, `ArrowLeft` / `ArrowRight`, then **read back the visible duration readout** before clicking **Generate** — slider keypresses can leave the duration unchanged and emit ~1.4–1.5s clips.
   - Avoid typing into the `8s` readout textbox — it is masked with an `s` suffix, and select-all + typing can produce the wrong value (e.g., `3` became `30s`). If you must type, verify the readout afterwards and correct it with the slider.
4. **Generate and wait**:
   - Click **Generate** and wait until the generating indicator clears and the **visible** result panel renders 4 variations with waveform players (or a video-synced preview when a video is attached).
   - Count variation rows/players rather than matching exact labels — they appear as **Variation N**, **Sound N**, or **Track N** depending on layout.
5. **Review and download**:
   - Always interact with the **visible** result container (desktop and mobile slots are both mounted).
   - **Download** sits inside each variation's **Audio actions** (`…`) menu (observed `data-testid="generate-sound-effects-more-actions-button"`), not as a standalone button. Avoid matching an unscoped `getByText('Download', { exact: true })`, which can resolve to the disabled top-level `data-testid="generate-sound-effects-download-button"` instead of a variation's menu item. Open `…` on the chosen variation (default the first) and choose the **visible** **Download** item only when a local file is needed. The file is a `.wav` (`Firefly_audio_<prompt>_variation<N>.wav`); move it into the session working directory (see **Guardrails**).
   - **Fast reliable fallback (`blob:` URL)**: If clicking `generate-sound-effects-more-actions-button` does not expose a visible `role="menuitem"` in Shadow DOM, or the menu's **Download** produces no file, extract the variation directly from its `<audio>` player's already-loaded `blob:` URL via a temporary `<a download>` + `waitForEvent('download')` — note that Sound Effects `<audio>` tags live inside Shadow DOM with `0×0` boxes, so omit `.filter({ visible: true })` and match by `readyState >= 1 && duration > 0`; see [Audio results — save from the player](../firefly-studio/REFERENCE.md#verifying-a-download).

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
- Do not click **Generate again** unless the user asks for additional variations.
