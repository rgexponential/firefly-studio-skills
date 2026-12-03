# Firefly Studio Browser Interaction Reference

Shared UI mechanics that apply across Adobe Firefly web apps (`https://firefly.adobe.com`).

## Authentication & Session Readiness

1. Navigate to the target route (`https://firefly.adobe.com/image-generate`, etc.) and wait for the page load event.
2. Confirm the URL is on the Firefly host (not an Adobe authentication host) and no **Sign in** button is blocking generation.
3. Confirm the signed-in profile avatar is visible in the top navigation bar.
4. If the user is signed out or redirected to sign in (initially or mid-session after token expiry):
   - Do **not** ask for credentials or attempt scripted sign-in.
   - Save the current step/prompt in your notes, ask the user to complete sign-in in the open browser window, and resume from the same step once the Firefly workspace is visible.
   - Reuse that same browser tab/context (and encourage a persistent browser profile such as Playwright MCP `--user-data-dir`) so the session persists across runs.

## Spectrum Web Components & Shadow DOM

Firefly is built with Adobe Spectrum Web Components (`sp-picker`, `sp-menu-item`, `sp-slider`, `sp-action-button`, `sp-overlay`). Keep these behaviors in mind:

- **Prefer accessible roles and labels** (`role="textbox"`, `role="button"`, `role="listbox"`, `role="slider"`, `role="menuitem"`, visible text) from the accessibility snapshot rather than brittle CSS classes.
- **Portaled picker menus**: When you open a dropdown (`sp-picker`, such as the Model, Aspect Ratio, Resolution, or Language picker), its menu items are portaled to the document root inside a visible `role="listbox"` / `sp-menu-item` list. Search at page scope for the open option, not inside the trigger button.
- **Hover + focus for nav flyouts**: In the left Primary navigation rail (`Image`, `Video`, `Audio`), hover and focus the category link to open its flyout menu before clicking a destination menu item (or navigate directly by URL).
- **Responsive dual slots**: Audio quick-action pages mount both a desktop and a mobile result container and hide one via CSS. Always target the **visible** result container.

## Prompt & Script Entry

- **Rich text prompt boxes** (Image Generate, Video Generate, Image Editor Prompt tool):
  1. Click to focus the prompt textbox.
  2. Select all (`Control+A` or `Meta+A`) and press `Backspace` to clear existing text cleanly.
  3. Insert or type the prompt text so input events fire and enable the **Generate** button.
  4. Verify the prompt text is present before clicking **Generate**.
- **Audio prompt & script boxes** (Music, Sound Effects, Speech):
  - Typing or filling must trigger input events so the character counter updates and the **Generate** button becomes enabled.
  - On Text to Speech, `[tone]` tags (e.g., `[cheerful]`, `[whisper]`) can be inserted via the **Add tone** control or typed inline.

## Sliders (Duration, Speed, Adjustments)

1. Read the slider's current value, `min`, `max`, and `step` attributes (or visible readout).
2. Click along the track proportionally or focus the `role="slider"` thumb and adjust with `ArrowRight` / `ArrowLeft` (or `Home` / `End` for min/max).
3. Confirm the visible readout matches the desired value (e.g., `1:00` on Music, `0.4s` on Sound Effects, `1.0x` on Speech) before generating.

## Waiting for Generations to Complete

Never treat a mounted placeholder card as a finished asset:

- **Images**: Wait for any loading spinner/gradient overlay to disappear **and** verify the rendered `<img>` has `complete === true && naturalWidth > 0`. Typical wait: 10–45 seconds.
- **Videos**: Wait for the generating overlay to clear **and** verify the video poster/element is ready for playback. Typical wait: 45–180 seconds depending on model and duration.
- **Image Editor edits**: Wait for the in-progress gradient overlay to disappear and the updated canvas/image to settle. Typical wait: 10–60 seconds.
- **Audio (Music, Speech, Sound Effects)**: Wait for the generating indicator to clear and the waveform player(s) + Download button(s) to become visible. Typical wait: 15–90 seconds.

## Downloading & Uploading Local Files

- **Uploads**: Trigger the page's upload button (e.g., **Upload** → **Your device**, or a keyframe/reference drop zone) and attach the local file path through the browser's file-chooser handler. Verify the thumbnail preview appears before generating.
- **Downloads**: Click the visible **Download** button on the target result or variation and confirm the download completes cleanly. Report the saved file path or browser download name to the user.

## Error, Credit & Paywall Handling

- **Cost indicator**: Check the credit cost or free daily generations indicator next to **Generate** before kicking off expensive or multi-step runs.
- **Paywall / quota reached**: If an upgrade or paywall dialog opens, stop immediately and inform the user.
- **Generation failure / policy block**: Read the exact text from the error banner or toast. If it's a content-guideline or prompt issue, suggest a revised prompt and confirm before retrying; if it's a transient network error, retry at most once unless asked.
