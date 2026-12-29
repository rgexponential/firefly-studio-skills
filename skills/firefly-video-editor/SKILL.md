---
name: firefly-video-editor
description: Edit and assemble videos from Adobe Firefly assets using the Timeline Video Editor (https://firefly.adobe.com/timeline), the generative clip Video Editor (Prompt edit, Edit Frames, and Upscale), or a local ffmpeg for basic assembly when it is installed. Use when the user asks to assemble, stitch, or join clips, combine images or video with music, voiceover, or sound effects, trim or export a video project, or generatively edit, modify frames of, or upscale a generated video clip in Adobe Firefly.
---

# Firefly Video Editor

Adobe Firefly provides two complementary video-editing surfaces, and basic assembly can also run locally with ffmpeg. Choose the one that matches the user's goal:

| Goal | Surface | How to Open |
| --- | --- | --- |
| Assemble multiple clips, add music/speech/SFX tracks, trim, sequence, and export | **Timeline Video Editor** | Navigate to `<base-url>/timeline` (or `/timeline/new` for a fresh project), via Primary navigation **Video → Timeline**, or **Add to timeline** from a clip |
| Generatively edit, modify specific frames of, or upscale a single generated clip | **Clip Video Editor** | Click **Edit** on a generated video result in `/video-generate` |
| Basic assembly: join clips, image/slideshow + audio, add or mix music/voiceover/SFX, trim, fades | **Local ffmpeg** (if installed) | Shell commands in [FFMPEG.md](FFMPEG.md) |

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

## Choose the Assembly Path

Generative edits (Prompt, Frames, Upscale) always use the **Clip Video Editor** — ffmpeg cannot do them. For assembly, decide before downloading anything. **Default to local ffmpeg for basic edits whenever you have a shell tool**: run its capability check first, and use the Timeline only if the check fails, the user declines, or a Timeline condition below applies.

**Use local ffmpeg** when **all** of these hold:

- You have a shell tool, and the capability check in [FFMPEG.md](FFMPEG.md#1-capability-check) passes (`ffmpeg`, `ffprobe`, `libx264`, `aac`, plus any filter the edit needs).
- The edit is basic: joining clips in order, a still image or slideshow with audio, adding/replacing/mixing music, voiceover, or SFX (including ducking), trims, fades or simple crossfades, resizing/padding to one aspect ratio, loudness normalization.
- A local file is an acceptable deliverable.

**Use the Timeline** (Workflow A) when any of these hold:

- Precise multi-track work that benefits from visual review: many overlapping audio cues, per-clip timing against narration, layered or picture-in-picture video.
- Styled titles, text, or captions.
- The user wants an editable project or the result kept in Firefly (local ffmpeg output is not added to Generation history).
- The user asks for Firefly's editor, ffmpeg is missing or lacks a needed encoder/filter and the user declines installing it, or a recipe fails twice.

State the chosen path in the plan; the user's preference always wins. The local path downloads the inputs, which is the one intended exception to the Generation history handoff rule.

## Workflow A: Timeline Video Editor (`/timeline`)

1. Navigate to `<base-url>/timeline` (or `/timeline/new` to start a blank project). Timeline requires a signed-in Adobe account — if the page shows **Sign in** or **Try sign-in again**, pause for the user to sign in interactively.
2. Wait for the editor shell and timeline workspace to finish loading past **Loading timelines…**. On `/timeline/new`, a **New project** dialog appears first — confirm it with **Create project**.
3. **Mind the iframe boundary**: The editor workspace is rendered inside an embedded iframe. The left rail (**Project media**, **Generation history**), player, tracks, **Zoom in/out**, and the export popover (including its **Download video** button) live **inside the iframe** — use a frame locator. The top bar's **Download** / **Share** triggers and project title live in the **outer page**.
4. **Pick the project context**: Prefer opening the user's existing project (or the one created earlier in this pipeline) from the timelines list. A brand-new project starts with an empty **Project media** panel; that is expected — switch to the **Generation history** tab in the editor's left rail to see every generated clip, image, and audio track.
5. **Add media to the timeline**:
   - **Drop the first video clip before setting the frame size**: **Change aspect ratio** stays disabled until the timeline has media, and the first clip sets the canvas ratio — so drop a clip with the target ratio (e.g., `9:16`) first, then adjust if needed.
   - Drag previously generated or edited videos, images, music, speech, and sound effects from **Generation history** onto a track (no download/upload needed), or use **Add to timeline** from a clip. Upload from the local device only for external files.
   - **Before appending each additional clip, click Zoom out** until the end of the last clip sits comfortably inside the visible timeline (well left of the viewport edge). Drop the new clip just after that end so it snaps to the end of the sequence; verify its start time in the clip inspector or ruler.
6. **Arrange and refine**:
   - **Click and drag by position when overlays block locators**: Clip labels on the timeline are covered by the clip's media layer, so a locator `.click()` on the label can time out. Click or drag the clip body at the centre of its bounding box instead. Inside the editor iframe, add the iframe's own bounding-box offset to element coordinates when using page-level mouse actions.
   - **Additional audio tracks**: The "Drag music, speech, and sound effects" drop zone only exists while there is no audio track. After the first audio track exists, drop the next audio clip **just below the lowest audio track** to create a new track.
   - **Align audio starts**: Audio dropped from Generation history may not snap to `00:00`. Check its start in the ruler or inspector and drag it horizontally to align with the video start or the intended cue.
   - Place clips on video/audio tracks, trim clip start/end edges, reorder sequence, and adjust audio levels or timing to match narration and music.
   - Preview playback using the player controls to verify pacing and transitions.
7. **Export / Download**:
   - Click **Download** in the outer page; the export popover opens **inside the editor iframe**. Choose **Resolution**/**Quality** to match the source clips / best deliverable quality (or the user's requested setting), then click **Download video**.
   - Verify completion by waiting for the in-editor success message (e.g., "Your video is now downloading") **and** a new non-empty `.mp4`. The browser automation `download` event may never fire for this export, so also check the browser tool's output folder and the Downloads folder, then move the file into the session working directory (see **Guardrails**).
   - **Captions**: **Create captions from main track** works only when the speech is part of the main video track (for example clips with native **Audio**). With a voiceover on a separate audio track, the option stays disabled. In that case, either mux the voiceover into the video first (see [FFMPEG.md](FFMPEG.md) "Replace the soundtrack") and use that file as the main track, or tell the user to add captions in their publishing tool.
   - If the popover warns about an empty timeline, missing media, or media still processing, resolve that first instead of retrying.

## Workflow B: Generative Clip Video Editor (From `/video-generate`)

1. From `/video-generate`, click **Edit** on the target generated video result and wait until the editor loads (look for the **Done** / **Close** button and video player).
2. Choose the editing mode:
   - **Prompt** (default): Enter a natural-language edit instruction in the prompt box, select a model if requested, and click **Generate**.
   - **Frames**: Switch to **Frames** mode, pick a frame-editing model, select a frame slot (**Edit current frame**, **Edit first frame**, or **Edit last frame**, depending on the model), capture or upload the edited frame, and click **Generate**.
   - **Upscale**: Switch to **Upscale** mode, choose **Output resolution** (`1080p` or `4k`) and **Enhancement** (**Precise** with Speed/Quality, or **Creative** with Subtle/Bold), and click **Generate**.
3. Wait for generation to complete (typically 45–180 seconds), review the edited clip via screenshot or edit history strip, and click **Done**. Click **Download** only when a local `.mp4` is requested, saving it into the session working directory.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- Dismiss any upsell/credit banner before clicking editor mode controls so overlays do not intercept clicks.
- Generative video edits and upscales consume significant generative credits — verify mode, model, and prompt before clicking **Generate**.
- Timeline projects save automatically to the cloud. If the browser tab is lost, reopen the project URL and continue from the last verified edit.
