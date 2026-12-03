---
name: firefly-video-generate
description: Generate videos in Adobe Firefly at https://firefly.adobe.com/video-generate from text prompts or start/end keyframe images with model, aspect ratio, resolution, and duration controls. Use when the user asks to generate, animate, or create videos in Adobe Firefly.
---

# Firefly Video Generate

Generate text-to-video and image-to-video clips at `<base-url>/video-generate` (default `https://firefly.adobe.com/video-generate`).

## Quick Start

1. Navigate to `https://firefly.adobe.com/video-generate` (or enter via **Generate video** from an image in Image Generate / Image Editor).
2. Wait until the prompt bar, **Generate** button, and account avatar are visible (expand the prompt bar if collapsed).
3. Configure model, keyframes (optional), aspect ratio, resolution, and duration, enter the motion prompt, and click **Generate**.

## Workflow

1. **Inspect current settings**: Read the page accessibility snapshot to confirm video mode is active and check any pre-seeded keyframes or settings. Use **Clear all** to reset old prompts/keyframes (keeps the selected model).
2. **Choose an appropriate video model**:
   - Open the **Model** picker (`sp-picker`) and inspect available **Adobe models** and **Partner models** in the portaled menu at page scope.
   - Pick a model suited to the brief — match explicit model requests, or choose one that supports required capabilities (e.g., First/Last frame keyframes, references/Elements, requested duration, or native audio).
   - Re-inspect controls after changing models — supported aspect ratios, resolutions, quality/effort modes, durations, audio options, and keyframe slots depend on the chosen model.
3. **Attach start/end keyframes (optional, for Image-to-Video)**:
   - Click **Add First frame** (and optionally **Add Last frame**) or **References (N)** to pick a generated or edited image directly from **Generation history** (no download/upload needed), reuse one seeded via **Generate video**, or upload an external local file.
   - Wait for the keyframe thumbnail to finish attaching before generating.
4. **Configure video settings (default to `720p`)**:
   - **Default to `720p` resolution** (and standard quality/effort) to conserve credits and render time.
   - **Only** select a higher resolution, quality, or effort tier (e.g., `1080p`, `4K`, High/Pro) when the user explicitly asks for high quality or a specific resolution/quality — then pick the nearest option supported by the selected model.
   - Set **Aspect ratio** (e.g., `16:9`, `9:16`, `1:1`), **Duration**, and any camera motion or framing options requested by the user.
5. **Enter the motion prompt**:
   - Focus the prompt textbox, clear existing text (`Control+A`/`Meta+A` + `Backspace`), and insert a clear description of subject motion, camera movement, and atmosphere.
6. **Generate and wait for completion**:
   - Video generation consumes more credits and takes longer than image generation (typically 45–180 seconds).
   - Click **Generate** and wait until the generating overlay disappears and the video result/poster has decoded (`complete && naturalWidth > 0` on the preview or ready video element).
7. **Review and download**:
   - Capture a screenshot of the completed video card or inspect details via **Show details** in the history strip / **Grid view**.
   - Click **Download** to save the `.mp4` when requested.

## Handoffs to Other Firefly Apps

- **From Image Generate / Image Editor**: Start from an image's **Generate video** / **Image to video** action, or pick the image directly from **Generation history** into **Add First frame** / **Add Last frame**.
- **To Timeline / Sound Effects / Music / Speech**: All generated videos are saved in **Generation history** and can be picked directly in `firefly-video-editor` (`/timeline`), `firefly-sound-effects`, or paired with tracks from `firefly-music-generate` and `firefly-speech-generate` without downloading and re-uploading.

## Guardrails

- Always double-check prompt, keyframes, and settings before clicking **Generate** because video runs use more generative credits.
- Never stop polling prematurely during normal 1–3 minute video renders; only abort if an explicit error banner or paywall appears.
