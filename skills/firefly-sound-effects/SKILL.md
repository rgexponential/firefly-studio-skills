---
name: firefly-sound-effects
description: Generate sound effects in Adobe Firefly at https://firefly.adobe.com/generate/sound-effects from text prompts with optional prompt enhancement, decimal-second duration control, and Sync to video. Use when the user asks to generate sound effects (SFX), foley, or video-synced audio effects in Adobe Firefly.
---

# Firefly Sound Effects

Generate sound effects at `<base-url>/generate/sound-effects` (default `https://firefly.adobe.com/generate/sound-effects`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

1. Navigate to `https://firefly.adobe.com/generate/sound-effects` (reusing an authenticated tab if open).
2. Wait until the prompt textbox, **Duration** slider, and **Generate** button are visible.
3. Optionally upload a video to **Sync to video**, enter the SFX prompt, adjust duration/enhance-prompt, click **Generate**, and download from the 4 generated variations.

## Workflow

1. **Attach a video (optional, for Sync to video)**:
   - Pick a generated video directly from **Generation history** (no download/upload needed) or click **Upload media** for an external local video, wait for the preview to load, and use the **Video progress** slider if you need to align timing.
2. **Enter the sound effects prompt**:
   - Focus the **Prompt** textbox, use **Clear all** (or `Control+A`/`Meta+A` + `Backspace`) to clear existing text, and enter a specific acoustic description (e.g., *"Heavy wooden door creaking open slowly in a quiet stone hallway"*).
   - Toggle **Enhance prompt** on or off if shown and requested.
3. **Set Duration**:
   - Inspect the **Duration** slider (`role="slider"`, `1`–`30` seconds, default `8s`) or type directly into the duration readout textbox (`8s`) until it matches the requested length.
4. **Generate and wait**:
   - Click **Generate** and wait until the generating indicator clears and the **visible** result panel renders **Sound 1** through **Sound 4** with waveform players (or video-synced preview when a video is attached).
5. **Review and download**:
   - Always interact with the **visible** result container (desktop and mobile slots are both mounted).
   - Click **Download** on the chosen variation(s) (default **Sound 1** if unspecified) and report the downloaded file(s).

## Guardrails

- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
- Do not click **Generate again** unless the user asks for additional variations.
