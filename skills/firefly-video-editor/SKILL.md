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

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

## Workflow A: Timeline Video Editor (`/timeline`)

1. Navigate to `https://firefly.adobe.com/timeline` (or `/timeline/new` to start a blank project). Timeline requires a signed-in Adobe account — if the page shows **Sign in** or **Try sign-in again**, pause for the user to sign in interactively.
2. Wait for the editor shell and timeline workspace to finish loading past **Loading timelines…**.
3. **Mind the iframe boundary**: The editor workspace is rendered inside an embedded iframe. The left rail (**Project media**, **Generation history**), player, tracks, **Zoom in/out**, and the export popover (including its **Download video** button) live **inside the iframe** — use a frame locator. The top bar's **Download** / **Share** triggers and project title live in the **outer page**.
4. **Pick the project context**: Prefer opening the user's existing project (or the one created earlier in this pipeline) from the timelines list. A brand-new project starts with an empty **Project media** panel; that is expected — switch to the **Generation history** tab in the editor's left rail to see every generated clip, image, and audio track.
5. **Add media to the timeline**:
   - Drag previously generated or edited videos, images, music, speech, and sound effects from **Generation history** onto a track (no download/upload needed), or use **Add to timeline** from a clip. Upload from the local device only for external files.
   - **Before appending each additional clip, click Zoom out** until the end of the last clip sits comfortably inside the visible timeline (well left of the viewport edge). Drop the new clip just after that end so it snaps to the end of the sequence; verify its start time in the clip inspector or ruler.
6. **Arrange and refine**:
   - Place clips on video/audio tracks, trim clip start/end edges, reorder sequence, and adjust audio levels or timing to match narration and music.
   - Preview playback using the player controls to verify pacing and transitions.
7. **Export / Download**:
   - Click **Download** in the outer page; the export popover opens **inside the editor iframe**. Choose **Resolution**/**Quality** only if the user asked (otherwise keep defaults, `720p`-class where offered), then click **Download video**.
   - Verify completion by waiting for the in-editor success message (e.g., "Your video is now downloading") **and** confirming a new non-empty `.mp4` in the user's Downloads folder. The browser automation `download` event may never fire for this export, so do not block on it alone.
   - If the popover warns about an empty timeline, missing media, or media still processing, resolve that first instead of retrying.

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
- Timeline projects save automatically to the cloud. If the browser tab is lost, reopen the project URL and continue from the last verified edit.
