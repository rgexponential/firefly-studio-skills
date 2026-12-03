---
name: firefly-speech-generate
description: Generate spoken voiceovers and narration in Adobe Firefly at https://firefly.adobe.com/generate/speech with script editing, [tone] tags, model/language/voice pickers, and speed control. Use when the user asks to generate speech, voiceover, narration, or text-to-speech audio in Adobe Firefly.
---

# Firefly Speech Generate

Generate voiceovers and narration at `<base-url>/generate/speech` (default `https://firefly.adobe.com/generate/speech`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

1. Navigate to `https://firefly.adobe.com/generate/speech` (reusing an authenticated tab if open).
2. Wait until the script textbox, model/language pickers, voice carousel (with an active selected voice), and **Generate** button finish loading.
3. Choose model, language, voice, and speed, enter the script (optionally with `[tone]` tags), click **Generate**, and download the speech clip.

## Workflow

1. **Wait for the voice list to settle**:
   - After page load (and after switching **Model** or **Language**), wait until a voice is selected in the voice carousel before reading or changing voice selection.
2. **Choose Model and Language (if requested)**:
   - Open the **Model** picker (e.g., Firefly Speech or available partner models) and pick the requested option from the portaled dropdown at page scope.
   - Open the **Language** picker beside it and choose the target language/locale.
3. **Select a Voice**:
   - Browse the voice carousel or click **View all voices** to open the full voice modal (searchable/filterable by characteristics such as gender, age, or style).
   - Select the requested voice and confirm it shows as active.
4. **Set Speed & delivery sliders (optional)**:
   - Adjust the **Speed** slider (`role="slider"`, range `0.7`–`1.5`, default `1.0`) and any secondary delivery/pitch slider (`-3` to `+3`, default `0`) if shown and requested.
5. **Enter the Script**:
   - Focus the **Script editor** textbox, clear any existing text (`Control+A`/`Meta+A` + `Backspace`), and type/insert the narration script so input events fire and enable **Generate**.
   - Stay within the character counter limit (e.g., `5000` chars).
   - Add expressive `[tone]` tags inline or via the **Add tone** control when requested (e.g., `[warm]`, `[excited]`, `[whisper]`).
   - Optionally pick a **"Try a sample"** script if the user wants a quick demo.
6. **Generate and download**:
   - Click **Generate** (relabelled **Generate again** once a result exists).
   - Wait for the generating indicator to clear and the **visible** speech result panel (showing the waveform player and `voice · language · speed` caption) to appear.
   - Click **Download** on the visible result panel and report the downloaded file plus voice/language/speed used.

## Handoffs to Other Firefly Apps

- Combine the downloaded voiceover with video from `firefly-video-generate` and music from `firefly-music-generate`.

## Guardrails

- Target the **visible** result container (desktop and mobile slots are both mounted in the DOM).
- If a sign-in dialog, paywall, or error banner appears, stop and report the exact message to the user.
