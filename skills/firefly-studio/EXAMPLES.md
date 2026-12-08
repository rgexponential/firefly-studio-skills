# Firefly Studio Multi-App Workflow Examples

Concrete examples showing how to chain Firefly skills together for real creative goals.

## Example 1: Product Launch Teaser (Image → Edit → Video → Music → Speech)

**User goal**: *"Create a 5-second teaser video for a minimalist ceramic coffee mug on a sunlit wooden table, with a warm acoustic music track and a short voiceover."*

1. **Generate the hero image** (`firefly-image-generate`):
   - Navigate to `https://firefly.adobe.com/image-generate`.
   - Select aspect ratio `16:9` (matching the target video).
   - Prompt: *"Minimalist matte cream ceramic coffee mug on a sunlit oak table, soft morning window shadows, editorial product photography, warm natural light, shallow depth of field."*
   - Generate, wait for decoded results, inspect via screenshot, and select the strongest image.
2. **Refine in Image Editor** (`firefly-image-editor`) — *if needed*:
   - Click **Edit** on the chosen result (or open `/image-editor` and pick it directly from **Generation history**).
   - Use **Prompt** edit or **Remove** to clean up stray artifacts or adjust framing with **Crop & Rotate**.
   - Wait for the edit to finish — the edited image is saved automatically to **Generation history**.
3. **Animate into a video** (`firefly-video-generate`):
   - Click **Generate video** / **Image to video** from the edited result, or navigate to `/video-generate` and pick the edited hero image directly from **Generation history** as the First frame (no download/upload needed).
   - Prompt: *"Slow cinematic push-in toward the ceramic mug, gentle steam rising from hot coffee, soft shifting morning sunlight."*
   - Wait until a `<video>` element is mounted in the newest result card with loaded metadata (`duration > 0`).
4. **Score with background music** (`firefly-music-generate`):
   - Navigate to `https://firefly.adobe.com/generate/music`.
   - Click **Clear prompt** to remove the pre-filled sample, then fill the three tag slots: vibe *calm, warm*; style *acoustic guitar and soft piano, minimalist*; purpose *morning cafe product video*.
   - Set Duration to the desired length (e.g., `0:30`), generate, and audition/select the best track (saved in **Generation history**).
5. **Record narration** (`firefly-speech-generate`):
   - Navigate to `https://firefly.adobe.com/generate/speech`.
   - Enter script: *"Start your morning slow. Crafted for the moments that matter."* (add a `[warm]` tone through **Add tone** only if that control is offered for the chosen model and language).
   - Pick a natural voice in the user's target language, set speed to `1.0x`, and generate.
6. **Assemble & deliver** (`firefly-video-editor`):
   - **Basic (local ffmpeg available)**: Download the clip, music, and narration, then use [FFMPEG.md](../firefly-video-editor/FFMPEG.md) recipes — voiceover starting at 1 s with the music ducked under it, fade in/out, loudness normalize — and verify the output with `ffprobe`.
   - **Advanced or keep in Firefly**: Open `/timeline` and pull the generated video, music, and speech directly from **Generation history**, then export one combined video.
   - Or download individual deliverables if the user wants separate files. Every download is saved in the session working directory; report all generated assets, settings used, and each file's absolute path.

## Example 2: Social Campaign Asset Adaptation (Image Editor Only)

**User goal**: *"Take my local `banner.png`, remove the background, place it in a clean studio backdrop, and expand it to 16:9."*

1. Load `firefly-image-editor` and navigate to `https://firefly.adobe.com/image-editor`.
2. Upload `banner.png` from the empty state.
3. Run **Remove Background** (or use the **Prompt** tool: *"Keep the main subject unchanged and place it on a soft neutral studio cyclorama backdrop with gentle rim lighting"*).
4. Wait for completion, then select **Expand**, choose `16:9`, and generate.
5. Verify the expanded result visually and download the final image.

## Example 3: Video with Synced Sound Effects (Video → Sound Effects)

**User goal**: *"Generate a short clip of ocean waves crashing on rocky cliffs and add matching sound effects."*

1. Load `firefly-video-generate` and generate the ocean-waves clip at `/video-generate` (stored automatically in **Generation history**).
2. Load `firefly-sound-effects` and navigate to `https://firefly.adobe.com/generate/sound-effects`.
3. Select the generated video from **Generation history** (or upload if using an external local clip) to sync sound effects to it.
4. Prompt: *"Heavy ocean waves crashing against wet rocky cliffs, salty wind, seagulls distant."*
5. Generate, review the 4 synced sound variations, and download if local output is requested.

## Example 4: Multi-Shot UGC Ad with Native Audio (Image → Video × 3 → Timeline)

**User goal**: *"Make a 20-second vertical UGC-style ad of a creator talking about our water bottle in her kitchen."*

1. **Establish the look** (`firefly-image-generate`): Generate a `9:16` selfie-style still of the creator holding the bottle in her kitchen, pick the strongest variation.
2. **Shot 1** (`firefly-video-generate`): Pick the still from **Generation history** as **First frame**. In **Generative settings**, choose an audio-capable model from the preferred video pool (**Omni Flash 1.2**, **Seedance 2.5**, or **Kling 4.0**), pick the best supported resolution (e.g., `1080p`), set `9:16` and the longest suitable duration, and turn **Audio** on. Prompt with the spoken line in quotes (e.g., *She smiles at the camera and says, "Okay, I'm obsessed with this bottle."*). Wait for the `<video>` to mount in the newest card.
3. **Shots 2–3**: For continuity, use **Sample from generation** (when offered) on the previous clip to take a frame as the next **First frame**, so the same person and kitchen carry over. Scroll that card to the top of the viewport before sampling. If the model rejects References together with First/Last frames, keep only the First frame.
4. **Assemble** (`firefly-video-editor`): For a simple end-to-end join, local ffmpeg works too (normalize the three clips to `720:1280`, concatenate, add an optional music bed — see [FFMPEG.md](../firefly-video-editor/FFMPEG.md)). Otherwise open `/timeline`, switch the left rail to **Generation history**, and drag the three clips onto the video track in order — clicking **Zoom out** before each append so the sequence end stays in view. Native audio travels with each clip, so no separate Speech track is needed (optionally add a quiet `firefly-music-generate` bed).
5. **Export**: Click **Download** (outer page) → **Download video** (inside the editor iframe), then confirm the success message and move the new `.mp4` into the session working directory (from the browser tool's output folder or the Downloads folder).
