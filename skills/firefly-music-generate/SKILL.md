---
name: firefly-music-generate
description: Generate original instrumental music tracks in Adobe Firefly at https://firefly.adobe.com/generate/music with a vibe/style/purpose tag prompt, optional video scoring, duration control, and 4-track auditioning. Use when the user asks to create, compose, or generate background music or soundtracks in Adobe Firefly.
---

# Firefly Music Generate

Generate original music tracks at `<base-url>/generate/music` (default `https://firefly.adobe.com/generate/music`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Navigate to `<base-url>/generate/music` (reusing an authenticated tab if open).
2. Wait until the tag prompt, duration controls, and **Generate** button are visible.
3. Replace the pre-filled sample with your own vibe, style, and purpose tags (and an optional video), set the duration, click **Generate**, wait for the tracks, and download the chosen one(s) only if a local file is needed.

## Workflow

1. **Replace the sample prompt with your tags** — the prompt is not a free-text box:
   - It reads like a sentence with three tag slots — *A [vibe] song, with [style] style, for a [purpose]* — and **loads pre-filled with a random sample** (e.g., *cute, playful / kawaii chiptune / pet video*). Generating without replacing it produces the sample's music.
   - Click **Clear prompt**. **Generate** stays disabled ("Add at least one vibe, style, and purpose…") until each slot has a value.
   - For each empty slot (`role="textbox"` with placeholder `describe a vibe` / `describe a style` / `describe a purpose`; observed `data-tag-id` = the placeholder), click it, type the value with real keystrokes, and press `Enter` to commit it as a tag. The page also mounts **hidden** copies of these slots, the duration fields, and **Generate** for other screen sizes — filter every locator to visible elements (e.g., `locator.filter({ visible: true })`); `.first()` alone often picks a hidden copy and times out. Use suggested tag chips when they match. Translate a free-form brief into the three slots (e.g., vibe `warm, uplifting`; style `acoustic guitar and soft piano, 110 BPM`; purpose `product video`).
   - Verify the rendered tags (and that no sample tag remains) before generating. If this UI is replaced by a plain textbox in your deployment, clear it and type a full prompt instead.
   - Optionally attach a video from **Generation history** (or click **Upload video** / **Upload a file** for an external local clip) to score a video directly.
2. **Set Duration**:
   - Use the **Minutes**, **Tens of seconds**, and **Ones of seconds** fields, or the **Decrease duration** / **Increase duration** buttons (or the **Duration** slider if shown on your layout), and confirm the readout matches the requested length.
3. **Generate and wait**:
   - Check the credit/free-generation indicator if needed, then click **Generate** (relabelled **Generate again** after a result exists).
   - Wait until the generating indicator clears and the **visible** result panel shows 4 numbered variations with waveform players. Count the players rather than matching exact labels (**Track N** or **Variation N**, which vary by layout).
4. **Review and download**:
   - Note that the page mounts separate desktop and mobile result slots; always interact with the **visible** result panel.
   - Play/audition a track via its waveform player toggle if requested.
   - Download only when a local file is needed; Firefly apps can pick the track from **Generation history**. **Download** (observed `data-testid="music-generation-download-button"`) does not download by itself — it opens a menu; choose the **visible** **Download music** item (observed `download-soundtrack-option`; hidden copies of the menu exist) for the requested track(s) (default the first if unspecified). It saves audio only as `Track <N> - <prompt>.wav`. When a video was uploaded for scoring, a video-with-music option renders an `.mp4` first, which takes longer. Then move it into the session working directory (see **Guardrails**). If no file arrives, save the track from its visible `<audio>` player instead — see [Audio results — save from the player](../firefly-studio/REFERENCE.md#verifying-a-download).

## Handoffs to Other Firefly Apps

- Pick the track from **Generation history** in `firefly-video-editor` (`/timeline`), or pair it with clips from `firefly-video-generate`, narration from `firefly-speech-generate`, or effects from `firefly-sound-effects`.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
- Do not click **Generate again** unless the user asks for another set of variations.
