---
name: firefly-video-generate
description: Generate videos in Adobe Firefly at https://firefly.adobe.com/video-generate from text prompts or start/end keyframe images with model, aspect ratio, resolution, and duration controls. Use when the user asks to generate, animate, or create videos in Adobe Firefly.
---

# Firefly Video Generate

Generate text-to-video and image-to-video clips at `<base-url>/video-generate` (default `https://firefly.adobe.com/video-generate`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Navigate to `<base-url>/video-generate` (which preserves the active project context cleanly; avoid clicking hidden `ugi-generate-video-cta` mode toggles on `/image-generate`) or enter via a result card's **Generate video** button (`toolbar-media-generate-video`) to seed that image as the first frame.
2. Wait until the prompt bar, **Generate** button, and account avatar are visible (expand the prompt bar if collapsed).
3. Configure model, aspect ratio, resolution, duration, and audio, attach keyframes (optional), enter the motion prompt, and click **Generate**.

## Workflow

1. **Inspect current settings**: Read the page accessibility snapshot to confirm video mode is active and check any pre-seeded keyframes or settings. Use **Clear all** to reset old prompts/keyframes — note that **Clear all** also resets **Aspect ratio** and **Resolution** back to defaults (e.g., `16:9 • 720p`) while keeping the selected model, so always re-set them between video jobs.
2. **Open Generative settings & choose a video model**:
   - Model, Aspect ratio, Resolution, Duration, and Audio live in the **Generative settings** popover (button named `Generative settings`; observed `data-testid="ugi-generative-settings-button"`). Check whether the popover is already open before clicking its toggle — see [REFERENCE.md](../firefly-studio/REFERENCE.md#spectrum-web-components--shadow-dom).
   - Open the **Model** picker and inspect available models in the portaled menu at page scope.
   - **Check the active model first** — Firefly remembers the last model used from a previous session, which may not be the right choice for the current clip.
   - **Preferred video models**: Unless the user explicitly specifies another model, choose between **Omni Flash 1.2**, **Seedance 2.5**, and **Kling 4.0** (matching the exact label in the Model picker). Pick the one among those three that best fits the brief and required capabilities (e.g., First/Last frame keyframes, references/Elements, motion fidelity, requested duration, aspect ratio, or native audio).
   - Re-inspect controls after changing models — supported aspect ratios, resolutions, quality/effort modes, durations, audio options, and keyframe/reference slots depend on the chosen model.
3. **Configure video settings for the best result (before uploading keyframes)**:
   - **Order of operations**: Always set **Aspect ratio** and **Resolution** *before* uploading First/Last frames so matching ratios (e.g., `9:16` image → `9:16` video) attach the full uncropped frame cleanly without triggering an aspect-ratio crop.
   - Choose **Resolution** and quality/effort **for the best result** appropriate to the deliverable and supported by the selected model (e.g., `1080p` or the model's highest quality tier for final video; use `720p` only if the user asks for a quick draft or if `720p` is the best/only tier supported for the requested duration/controls).
   - Set **Aspect ratio** (e.g., `16:9`, `9:16`, `1:1`), **Duration**, and any camera motion or framing options requested by the user.
   - **Duration slider**: `[data-testid="ugi-duration-single-slider-trigger"]` is covered by `<div class="click-interceptor" aria-label="Duration: ...">`. Click `.click-interceptor` to interact with it, or set `[data-testid="duration-slider"]` directly and dispatch `input` and `change` events.
   - **Audio** (audio-capable models only): toggle the **Audio** switch (`role="switch"`, name `Audio`) on when the clip needs native sound — dialogue with lip sync, room tone, or ambience — which can replace a separate Speech or Sound Effects step. **Talking-head / UGC / presenter shots**: when the character is speaking on-camera, prefer native lip-synced dialogue (quoting the spoken line directly in the prompt on audio-capable models like **Omni Flash 1.2**) rather than muting the video and overlaying separate TTS. Leave Audio off when music/voiceover will be added later on the Timeline; note that some models still mux an AAC stream into the downloaded `.mp4` even with Audio off, so strip or mute it (`-an` / `muted`) during external assembly.
   - Close the popover explicitly (toggle the **Generative settings** button or click outside — `Escape` may close only an inner menu), confirm the inner pickers are gone, and check the summary chip (e.g., `9:16 • 1080p • 8s`).
4. **Attach start/end keyframes or references (optional, for Image-to-Video)**:
   - Click **Add First frame** (and optionally **Add Last frame**) or **References (N)** to pick a generated or edited image directly from **Generation history** (no download/upload needed), reuse one seeded via **Generate video**, or upload an external local file.
   - **Keyframe Crop modal (`Apply`)**: Uploading a keyframe whose aspect ratio does not match the current video aspect ratio opens a Crop modal (observed `FIREFLY-UGI-KEYFRAME-UPLOAD-WITH-CROP`) with an **Apply** button. If **Apply** is not clicked, the keyframe is silently dropped and the job runs as text-to-video. Always check for and click **Apply**, then verify the attached frame button (e.g., `"Replace First frame: <filename>"`) is present before clicking **Generate** (and re-check the summary chip, as attaching a keyframe may change Aspect ratio to `Auto`).
   - **Sample from generation** (when offered in the keyframe/reference menu): starts an eyedropper that picks a frame from a result already in the feed — including **generated videos**, which keeps the same person, product, or room consistent across sequential clips. Scroll the target result card to the top of the viewport (`scrollIntoView({ block: 'start' })`) before clicking so the floating prompt bar does not cover it.
   - Some models do not allow **References** and **First/Last frames** together (or limit the number of each). If a slot disappears or is disabled after attaching one, choose the input that matters most or switch models.
   - Wait for the keyframe/reference thumbnail to finish attaching before generating.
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
- Prefer generative video for organic character, environment, and ambient motion; for beats requiring strict screen-direction continuity or exact timed physics (where a video model may flip facing direction or add extra details), generate a clean background plate plus an isolated solid-chroma sprite in `firefly-image-generate` and animate in post.
- Never stop polling prematurely during normal 1–3 minute video renders; only abort if an explicit error banner or paywall appears.
