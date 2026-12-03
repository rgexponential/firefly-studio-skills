---
name: firefly-video-editor
description: Edit and assemble videos in Adobe Firefly using the Timeline Video Editor (https://firefly.adobe.com/timeline) or the generative clip Video Editor (Prompt edit, Edit Frames, and Upscale). Use when the user asks to assemble clips/audio on a timeline, trim or export a video project, or generatively edit, modify frames of, or upscale a generated video clip in Adobe Firefly.
---

# Firefly Video Editor

Adobe Firefly provides two complementary video-editing surfaces. Choose the one that matches the user's goal:

| Goal | Surface | How to Open |
| --- | --- | --- |
| Assemble multiple clips, add music/speech/SFX tracks, trim, sequence, and export | **Timeline Video Editor** | Navigate to `<base-url>/timeline` (or `/timeline/new` for a fresh project), via Primary navigation **Video → Timeline**, or **Add to timeline** from a clip |
| Generatively edit, modify specific frames of, or upscale a single generated clip | **Clip Video Editor** | Click **Edit** on a generated video result in `/video-generate` |

## Workflow A: Timeline Video Editor (`/timeline`)

1. Navigate to `https://firefly.adobe.com/timeline` (or `/timeline/new` to start a blank project). Timeline requires a signed-in Adobe account — if the page shows **Sign in** or **Try sign-in again**, pause for the user to sign in interactively.
2. Wait for the editor shell and timeline workspace (embedded in its editor frame) to finish loading past **Loading timelines…**.
3. **Add media to the timeline**:
   - Pick previously generated or edited videos, images, music, speech, and sound effects directly from **Generation history** (no download/upload needed), or use **Add to timeline** from a clip. Upload from the local device only for external files.
4. **Arrange and refine**:
   - Place clips on video/audio tracks, trim clip start/end edges, reorder sequence, and adjust audio levels or timing to match narration and music.
   - Preview playback using the player controls to verify pacing and transitions.
5. **Export / Download**:
   - Click **Export** / **Download**, choose the requested resolution/format if prompted, wait for rendering to finish, and confirm the exported video file.

## Workflow B: Generative Clip Video Editor (From `/video-generate`)

1. From `/video-generate`, click **Edit** on the target generated video result and wait until the editor loads (look for the **Done** / **Close** button and video player).
2. Choose the editing mode:
   - **Prompt** (default): Enter a natural-language edit instruction in the prompt box, select a model if requested, and click **Generate**.
   - **Frames**: Switch to **Frames** mode, pick a frame-editing model, select a frame slot (**Edit current frame**, **Edit first frame**, or **Edit last frame**, depending on the model), capture or upload the edited frame, and click **Generate**.
   - **Upscale**: Switch to **Upscale** mode, choose **Output resolution** (`1080p` or `4k`) and **Enhancement** (**Precise** with Speed/Quality, or **Creative** with Subtle/Bold), and click **Generate**.
3. Wait for generation to complete (typically 45–180 seconds), review the edited clip via screenshot or edit history strip, and click **Done** or **Download**.

## Guardrails

- Dismiss any upsell/credit banner before clicking editor mode controls so overlays do not intercept clicks.
- Generative video edits and upscales consume significant generative credits — verify mode, model, and prompt before clicking **Generate**.
