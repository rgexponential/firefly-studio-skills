---
name: firefly-image-generate
description: Generate images in Adobe Firefly at https://firefly.adobe.com/image-generate using text prompts, model selection, aspect ratios, reference images, and Elements (@-mentions). Use when the user asks to create, generate, or iterate on images in Adobe Firefly.
---

# Firefly Image Generate

Generate and iterate on images at `<base-url>/image-generate` (default `https://firefly.adobe.com/image-generate`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Navigate to `<base-url>/image-generate` (reusing an authenticated tab if open).
2. Wait until the prompt bar, **Generate** button, and account avatar are visible (expand the prompt bar if collapsed).
3. Configure model and settings, enter the prompt, click **Generate**, and wait for decoded images.

## Workflow

1. **Inspect current settings**: Read the page accessibility snapshot to see the active model, aspect ratio, resolution/quality, and any attached references. Use **Clear all** if prior references or settings would interfere (note: **Clear all** keeps the selected model).
2. **Open Generative settings & choose the best model first**:
   - **Hard order of operations**: **pick the model first, attach references second, and set/re-verify aspect ratio & resolution third.** Switching models after attaching a reference triggers `"Unsupported references were removed"` and drops attached references.
   - Model, Aspect ratio, and Resolution live in the **Generative settings** popover (button named `Generative settings`; observed `data-testid="ugi-generative-settings-button"`). It toggles, so click it only if the inner pickers are not already visible — see [REFERENCE.md](../firefly-studio/REFERENCE.md#spectrum-web-components--shadow-dom).
   - Open the **Model** picker and inspect available **Adobe models** and **Partner models** at page scope.
   - **Check the active model first** — Firefly remembers the last model used from a previous session, which may not be the best fit for the current prompt.
   - Unless the user explicitly specifies a model (or asks for a commercially safe Adobe-only model), select the **best model appropriate to the task or domain** — inspect the picker for the latest top-tier partner models (for example **GPT Image 2.6 Sunburst**, **Gemini Nano Banana 2.1**, **Muse Image 2**) rather than settling for older defaults:
     - **Photorealistic scenes, portraits, or editorial photography**: choose the strongest photorealism-oriented model available in the picker.
     - **3D realistic renders, product visuals, or material/architectural lighting**: choose a model that excels at 3D realism and crisp material/lighting fidelity.
     - **Typography / text-in-image / graphic design**: choose a model strong at accurate text rendering and layout.
     - **Stylized illustration, concept art, or painterly styles**: choose a model suited to expressive stylized artwork.
     - **Elements (`@`-mentions) or image-reference workflows**: choose the strongest model that supports those reference controls.
   - **Do not worry about credits** or avoid partner models to save credits unless the user explicitly asks about credit limits or specifies a model.
   - Re-check available settings after switching models, since resolution, quality/effort, aspect ratio, and reference support vary by model.
3. **Attach references or Elements (optional)**:
   - For multi-scene stories on Elements-capable models, prefer typed Semantic Elements (**Character**, **Location**, **Object**) referenced as inline `@`-mention pills (create from the **Elements** panel or a result card's **Reuse as element** button, observed `data-testid="toolbar-semantic-element-create"` — see `firefly-elements`) so you can swap locations without bleeding backgrounds or losing characters/props.
   - Use **References (N)** in the prompt bar to pick existing images directly from **Generation history** (no download/upload needed) or upload external local files (note: `input#file-input` accepts one file at a time) — ideal as a per-location anchor fallback on models without Elements support, or for exact same-camera match-cuts.
   - **Surroundings continuity**: When generating multiple scenes with the same character in a new setting (e.g., placing someone from an outdoor reference photo into a living room), anchor Scene 2+ to the *first generated indoor image* rather than the original outdoor photo so backgrounds, props, and lighting stay consistent across scenes.
4. **Set & re-verify aspect ratio, resolution, and quality for the best result**:
   - Open the **Aspect ratio** picker (observed `data-testid="ugi-aspect-ratio-picker"`) and choose the requested ratio (e.g., `16:9`, `1:1`, `9:16`, `4:3`, `3:4`). Note: attaching or swapping a reference image may reset **both** Aspect ratio (to `Auto`) and **Resolution** (e.g., `2K` → `1K`) — always re-verify both in the summary chip after changing references.
   - Choose **resolution and quality/effort for the best result** appropriate to the deliverable (for example, `2K` / High / Ultra when supported — especially for final assets, print, or `1080p`+ video stills that will be panned/zoomed). Generate one full-frame image per scene rather than packing multiple shots into 2×2 grid sheets. Do **not** downgrade to `720p`/`1K` drafts to conserve credits unless the user explicitly asks for fast drafts, a lower resolution, or credit limits.
5. **Enter the prompt**:
   - Focus the prompt textbox (`Describe what you want to generate`), clear any existing draft (`Control+A`/`Meta+A` + `Backspace`), and insert the prompt text. Poll until `ugi-generate-button` no longer has the `disabled` attribute before clicking (otherwise Spectrum's wrapping `<overlay-trigger disabled>` intercepts pointer events).
6. **Generate and wait for completion**:
   - **Close the settings popover explicitly** before touching the prompt: `Escape` may close only the inner picker menu and leave the popover open, where it intercepts prompt clicks. Click the **Generative settings** button again (or click an empty area outside), confirm the inner pickers are gone, confirm the **Image** mode toggle is active (not **Video**), and confirm the summary chip (e.g., `16:9 • 2K`).
   - **Target the prompt bar's Generate button precisely**: never match an unscoped `/^Generate/i` locator — every feed card has a **Generate video** button (`toolbar-media-generate-video`), and clicking it silently switches the prompt bar from **Image** to **Video** mode. Scope to the **Prompt** region (exact name `Generate`) or use `data-testid="ugi-generate-button"`.
   - **Handle virtualized feed waiting (or batch → Grid view)**: Before clicking **Generate**, snapshot the `src` values of existing feed `<img>` elements. The Generations feed is virtualized (often keeping only ~3 `role="article"` cards in the DOM), so `articles.count() > beforeCount` can time out and `articles.last()` can pick the wrong card in multi-image loops. Wait until loading placeholders clear **and** a `role="article"` card contains an unseen `<img>` whose `alt` prefix matches the prompt (Firefly populates `alt` with the first ~30 chars of the prompt) and has decoded (`complete && naturalWidth > 0`). For multi-scene sets, queue prompts ~2 seconds apart in one call and switch to **Grid view** (`media-grid-item-download`) in a follow-up call to verify and download — see [REFERENCE.md](../firefly-studio/REFERENCE.md#waiting-for-generations-to-complete).
7. **Review and deliver**:
   - Take a screenshot or inspect the results in the feed, history filmstrip (oldest → newest), or **Grid view** (newest-first).
   - Click **Show details** on a thumbnail to verify prompt, model, and resolution metadata.
   - When a local file is requested, locate the matching result card (by its `<img alt>` prefix / unseen `src`, not blindly `articles.last()`), select it, and click **Download** in its toolbar (observed `toolbar-media-download`); for several results, select them in the **Generations** grid and use the selection toolbar's **Download** (may produce one `.zip`). Then move the files into the session working directory and report each path (see **Guardrails**).

## Handoffs to Other Firefly Apps

- **To Image Editor**: Scroll the result card to the top of the viewport, then click **Edit** on its toolbar (observed `data-testid="toolbar-image-editor"`; opens Image Editor with that image loaded) and switch to `firefly-image-editor`.
- **To Video Generate**: Use the result's **Generate video** action (seeds the image as the start keyframe) and switch to `firefly-video-generate`.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- Do not pause to warn about credits for image generations unless the user explicitly asked to monitor or limit credit spend.
- If a paywall, credit limit, or content-policy banner appears, stop and report the exact message to the user.
