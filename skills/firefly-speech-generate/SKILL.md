---
name: firefly-speech-generate
description: Generate spoken voiceovers and narration in Adobe Firefly at https://firefly.adobe.com/generate/speech with script editing, model-dependent tone tags and pauses, model/language/voice pickers, and speed control. Use when the user asks to generate speech, voiceover, narration, or text-to-speech audio in Adobe Firefly.
---

# Firefly Speech Generate

Generate voiceovers and narration at `<base-url>/generate/speech` (default `https://firefly.adobe.com/generate/speech`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Navigate to `<base-url>/generate/speech` (reusing an authenticated tab if open).
2. Wait until the script textbox, model/language pickers, voice carousel (with an active selected voice), and **Generate** button finish loading.
3. Choose model, language, voice, and speed, enter the script, click **Generate**, confirm synthesis started, and pick or download the speech clip.

## Workflow

1. **Wait for the voice list to settle**:
   - After page load (and after switching **Model** or **Language**), wait until a voice is selected in the voice carousel before reading or changing voice selection.
2. **Choose Model and Language**:
   - Open the **Model** picker and choose the **best model appropriate for the target language, voice quality, and expressiveness/tone needs** (unless the user explicitly specifies a model). Clicking an inner `<button>` inside the Model combobox can fail to open the menu — click `[aria-label="Model"] [role="combobox"]` instead, then pick the menu item (for example, observed `data-testid="firefly-menu-item-tts-model-eleven-labs-v3-dnt"` for ElevenLabs v3). Do not downgrade model choice to conserve credits unless the user asks.
   - If a **Language** `combobox` (`Select a language`) is shown beside it — click the `combobox` itself rather than an inner button (clicking an inner button can toggle/close unexpectedly) — and choose the target language/locale explicitly rather than leaving it on **Auto detect**. After selection, the control's accessible text includes the chosen language (for example `"Hindi\nSelect a language"`). Note: some multilingual partner models (such as ElevenLabs v3) omit the Language combobox and infer the language directly from the script.
3. **Select a Voice**:
   - Browse the voice carousel or click **View more** (on older builds **View all voices**) to expand the full voice list (searchable/filterable by characteristics such as gender, age, or style). It may open an inline panel with a **Go back** button rather than a `role="dialog"` modal.
   - **Regional/accent search gotcha**: Searching country/accent names like `"Indian"` in **View more → Search voices** can return zero matches on models such as ElevenLabs v3 because voice names and descriptions often omit the country name (e.g., `Anika - Animated, Friendly and Engaging`, `Priyanka Sogam`). When selecting regional or Hinglish voices, clear the search box and scan the full **View more** list.
   - Select the requested voice and confirm it shows as active.
4. **Set Speed & delivery sliders (optional)**:
   - Adjust the **Speed** slider (`role="slider"`, range `0.7`–`1.5`, default `1.0`) and any secondary delivery/pitch slider (`-3` to `+3`, default `0`) if shown and requested.
5. **Enter the Script**:
   - Focus the **Script editor** textbox, clear any existing text (`Control+A`/`Meta+A` + `Backspace`), and type/insert the narration script so input events fire and enable **Generate**. For multi-character scripts, batching all lines for one character voice (separated by blank paragraph breaks `\n\n\n`) into one generation keeps voice timbre consistent and slices cleanly in post.
   - Stay within the character counter limit (e.g., `5000` chars).
   - **Hinglish / Romanized pronunciation**: TTS models can mispronounce less-common Romanized Hindi words (for example `"kamra"` vs `"room"`). In Hinglish scripts, favor natural English or widely recognized Hinglish words over ambiguous Romanized spellings.
   - **Tone tags are model- and language-dependent.** Only insert `[tone]` tags when an **Add tone** control is visible, and insert them through it. If it is absent (e.g., Firefly Speech in locales such as Hindi exposes only **Add Text** / **Add Pause**), do not type bracketed tags — they may be read aloud. Shape delivery with punctuation, sentence breaks, **Add pause**, voice choice, and **Speed**.
   - Optionally pick a **"Try a sample"** script if the user wants a quick demo.
6. **Generate and download**:
   - Click **Generate** (relabelled **Generate again** once a result exists), and **immediately check for a credit-cost confirmation modal** (`Cancel` / `Continue`, observed `data-testid="credit-cost-dialog-confirm-button"`). Waiting for synthesis without dismissing this modal will time out; click **Continue** automatically unless the user explicitly asked to monitor or cap credit spend (see [Error, Credit & Paywall Handling](../firefly-studio/REFERENCE.md#error-credit--paywall-handling)).
   - Confirm synthesis actually started (a processing message such as "We are processing your audio" or a generating indicator). With **Auto detect**, the first click may only resolve the language; if nothing is processing after a few seconds (and no confirmation dialog is open), click **Generate** once more — never click twice while processing is visible.
   - Wait for the generating indicator to clear and the **visible** speech result panel to finish: do not rely solely on a light-DOM `<audio>` element (models such as ElevenLabs v3 render a waveform player without one). Confirm completion by checking that the processing text has cleared, the history carousel count (`[aria-label="Carousel items"] [role="listitem"]`) increased, and the visible **Download** button is enabled.
   - Report the voice/language/speed used. Click **Download** on the visible result panel only when a local file is needed (audio, typically `.wav`); Firefly apps can pick the clip from **Generation history**. Then move it into the session working directory (see **Guardrails**). If no file arrives, save it from the `<audio>` player — see [Audio results — save from the player](../firefly-studio/REFERENCE.md#verifying-a-download).

## Handoffs to Other Firefly Apps

- Pick the voiceover from **Generation history** in `firefly-video-editor` (`/timeline`), or combine it with video from `firefly-video-generate` and music from `firefly-music-generate`.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- Target the **visible** result container (desktop and mobile slots are both mounted in the DOM).
- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
