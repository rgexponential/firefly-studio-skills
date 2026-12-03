---
name: firefly-music-generate
description: Generate original instrumental music tracks in Adobe Firefly at https://firefly.adobe.com/generate/music with text prompts, sample prompts, duration control, and 4-track auditioning. Use when the user asks to create, compose, or generate background music or soundtracks in Adobe Firefly.
---

# Firefly Music Generate

Generate original music tracks at `<base-url>/generate/music` (default `https://firefly.adobe.com/generate/music`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

1. Navigate to `https://firefly.adobe.com/generate/music` (reusing an authenticated tab if open).
2. Wait until the prompt textbox, **Vibe/Style/Purpose** tags, duration controls, and **Generate** button are visible.
3. Enter a music prompt (and optional tags or synced video), set the desired duration, click **Generate**, wait for the generated tracks, and download the chosen track(s).

## Workflow

1. **Enter the music prompt & tags**:
   - Focus the prompt textbox, use **Clear prompt** (or `Control+A`/`Meta+A` + `Backspace`) if needed, and enter a descriptive prompt covering genre, instruments, mood, tempo, and energy (e.g., *"Warm acoustic guitar and soft piano, upbeat indie folk, gentle percussion, 110 BPM"*).
   - Optionally select or edit **Vibe**, **Style**, and **Purpose** tags (e.g., `fast`, `electronic`, `sports highlight`) to steer the track.
   - Optionally attach a video from **Generation history** (or click **Upload video** / **Upload a file** for an external local clip) to score a video directly.
2. **Set Duration**:
   - Use the **Minutes**, **Tens of seconds**, and **Ones of seconds** fields, or the **Decrease duration** / **Increase duration** buttons (or the **Duration** slider if shown on your layout), and confirm the readout matches the requested length.
3. **Generate and wait**:
   - Check the credit/free-generation indicator if needed, then click **Generate** (relabelled **Generate again** after a result exists).
   - Wait until the generating indicator clears and the **visible** result panel shows the 4 numbered variations (**Track 1** through **Track 4**) with waveform players.
4. **Review and download**:
   - Note that the page mounts separate desktop and mobile result slots; always interact with the **visible** result panel.
   - Play/audition a track via its waveform player toggle if requested.
   - Click **Download** on the requested track number(s) (default to **Track 1** if the user did not specify which variation) and report the downloaded file(s).

## Handoffs to Other Firefly Apps

- Pair downloaded music with clips from `firefly-video-generate`, narration from `firefly-speech-generate`, or effects from `firefly-sound-effects`.

## Guardrails

- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
- Do not click **Generate again** unless the user asks for another set of variations.
