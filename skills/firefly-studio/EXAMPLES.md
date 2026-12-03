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
   - Wait for the video generation overlay to clear and verify playback readiness.
4. **Score with background music** (`firefly-music-generate`):
   - Navigate to `https://firefly.adobe.com/generate/music`.
   - Prompt: *"Warm acoustic guitar and soft piano, calm morning cafe mood, gentle minimalist groove, instrumental."*
   - Set Duration to the desired length (e.g., `0:30`), generate, and audition/select the best track (saved in **Generation history**).
5. **Record narration** (`firefly-speech-generate`):
   - Navigate to `https://firefly.adobe.com/generate/speech`.
   - Enter script: *"[warm] Start your morning slow. Crafted for the moments that matter."*
   - Pick a natural voice in the user's target language, set speed to `1.0x`, and generate.
6. **Assemble & deliver**: Either open `/timeline` (`firefly-video-editor`) and pull the generated video, music, and speech directly from **Generation history** to export one combined video, or download individual deliverables if the user wants separate files. Report all generated assets and settings used.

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
