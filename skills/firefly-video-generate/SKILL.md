---
name: firefly-video-generate
description: Generate videos in Adobe Firefly at https://firefly.adobe.com/video-generate from text prompts or start/end keyframe images with model, aspect ratio, resolution, and duration controls. Use when the user asks to generate, animate, or create videos in Adobe Firefly.
---

# Firefly Video Generate

Generate text-to-video and image-to-video clips at `<base-url>/video-generate` (default `https://firefly.adobe.com/video-generate`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

1. Navigate to `<base-url>/video-generate` (or enter via **Generate video** from an image in Image Generate / Image Editor).
2. Wait until the prompt bar, **Generate** button, and account avatar are visible (expand the prompt bar if collapsed).
3. Configure model, keyframes (optional), aspect ratio, resolution, and duration, enter the motion prompt, and click **Generate**.

## Workflow

1. **Inspect current settings**: Read the page accessibility snapshot to confirm video mode is active and check any pre-seeded keyframes or settings. Use **Clear all** to reset old prompts/keyframes (keeps the selected model).
2. **Open Generative settings & choose a video model**:
   - Model, Aspect ratio, Resolution, Duration, and Audio live in the **Generative settings** popover (button named `Generative settings`; observed `data-testid="ugi-generative-settings-button"`). Check whether the popover is already open before clicking its toggle — see [REFERENCE.md](../firefly-studio/REFERENCE.md#spectrum-web-components--shadow-dom).
   - Open the **Model** picker and inspect available **Adobe models** and **Partner models** in the portaled menu at page scope.
   - **Check the active model first** — Firefly remembers the last model used, which may be a higher-cost **Partner model** from a previous session. Read the model name and credit cost before generating. Prefer an **Adobe Firefly model** for commercial or client work unless the user asks for a specific partner model or needs a capability only a partner model offers (then say so in the plan).
   - Pick a model suited to the brief — match explicit model requests, or choose one that supports required capabilities (e.g., First/Last frame keyframes, references/Elements, requested duration, or native audio).
   - Re-inspect controls after changing models — supported aspect ratios, resolutions, quality/effort modes, durations, audio options, and keyframe/reference slots depend on the chosen model.
3. **Attach start/end keyframes or references (optional, for Image-to-Video)**:
   - Click **Add First frame** (and optionally **Add Last frame**) or **References (N)** to pick a generated or edited image directly from **Generation history** (no download/upload needed), reuse one seeded via **Generate video**, or upload an external local file.
   - **Sample from generation** (when offered in the keyframe/reference menu): starts an eyedropper that picks a frame from a result already in the feed — including **generated videos**, which keeps the same person, product, or room consistent across sequential clips. Scroll the target result card to the top of the viewport (`scrollIntoView({ block: 'start' })`) before clicking so the floating prompt bar does not cover it.
   - Some models do not allow **References** and **First/Last frames** together (or limit the number of each). If a slot disappears or is disabled after attaching one, choose the input that matters most or switch models.
   - Wait for the keyframe/reference thumbnail to finish attaching before generating (attaching a keyframe may force aspect ratio to `Auto`).
4. **Configure video settings (default to `720p`)**:
   - **Default to `720p` resolution** (and standard quality/effort) to conserve credits and render time.
   - **Only** select a higher resolution, quality, or effort tier (e.g., `1080p`, `4K`, High/Pro) when the user explicitly asks for high quality or a specific resolution/quality — then pick the nearest option supported by the selected model.
   - Set **Aspect ratio** (e.g., `16:9`, `9:16`, `1:1`), **Duration**, and any camera motion or framing options requested by the user.
   - **Audio** (audio-capable models only): toggle the **Audio** switch (`role="switch"`, name `Audio`) on when the clip needs native sound — dialogue with lip sync, room tone, or ambience — which can replace a separate Speech or Sound Effects step. Write spoken lines in the prompt in quotes. Leave it off when music/voiceover will be added later on the Timeline.
   - Close the popover explicitly (toggle the **Generative settings** button or click outside — `Escape` may close only an inner menu), confirm the inner pickers are gone, and check the summary chip (e.g., `9:16 • 720p • 8s`).
5. **Enter the motion prompt**:
   - Focus the prompt textbox, clear existing text (`Control+A`/`Meta+A` + `Backspace`), and insert a clear description of subject motion, camera movement, and atmosphere.
6. **Generate and wait for completion**:
   - Video generation consumes more credits and takes longer than image generation (typically 45–180 seconds).
   - Click **Generate** (observed `data-testid="ugi-generate-button"`), then watch the **newest result card** (`getByRole('article')` — cards are `role="article"` elements, not `<article>` tags): it is complete only when a `<video>` element is mounted inside that card and its metadata has loaded (`readyState >= 1`, `duration > 0`). Do **not** treat an enabled **Download** button as completion — it can be enabled while the clip is still rendering.
7. **Review and download**:
   - Capture a screenshot of the completed video card or inspect details via **Show details** in the history strip / **Grid view**.
   - Only when the user wants a local file: after the `<video>` has loaded, click **Download** on that card (observed `data-testid="toolbar-media-download"`), move the `.mp4` into the session working directory, and verify it is non-empty (optionally `ffprobe`; see **Guardrails**).

## Handoffs to Other Firefly Apps

- **From Image Generate / Image Editor**: Start from an image's **Generate video** / **Image to video** action, or pick the image directly from **Generation history** into **Add First frame** / **Add Last frame**.
- **To Timeline / Sound Effects / Music / Speech**: All generated videos are saved in **Generation history** and can be picked directly in `firefly-video-editor` (`/timeline`), `firefly-sound-effects`, or paired with tracks from `firefly-music-generate` and `firefly-speech-generate` without downloading and re-uploading.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- Always double-check prompt, keyframes, and settings before clicking **Generate** because video runs use more generative credits.
- Never stop polling prematurely during normal 1–3 minute video renders; only abort if an explicit error banner or paywall appears.
