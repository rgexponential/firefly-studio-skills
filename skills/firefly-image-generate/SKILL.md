---
name: firefly-image-generate
description: Generate images in Adobe Firefly at https://firefly.adobe.com/image-generate using text prompts, model selection, aspect ratios, reference images, and Elements (@-mentions). Use when the user asks to create, generate, or iterate on images in Adobe Firefly.
---

# Firefly Image Generate

Generate and iterate on images at `<base-url>/image-generate` (default `https://firefly.adobe.com/image-generate`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup command with the user and offer to configure it automatically.

1. Navigate to `<base-url>/image-generate` (reusing an authenticated tab if open).
2. Wait until the prompt bar, **Generate** button, and account avatar are visible (expand the prompt bar if collapsed).
3. Configure model and settings, enter the prompt, click **Generate**, and wait for decoded images.

## Workflow

1. **Inspect current settings**: Read the page accessibility snapshot to see the active model, aspect ratio, resolution/quality, and any attached references. Use **Clear all** if prior references or settings would interfere (note: **Clear all** keeps the selected model).
2. **Open Generative settings & choose an appropriate model**:
   - Model, Aspect ratio, and Resolution live in the **Generative settings** popover (button named `Generative settings`; observed `data-testid="ugi-generative-settings-button"`). It toggles, so click it only if the inner pickers are not already visible — see [REFERENCE.md](../firefly-studio/REFERENCE.md#spectrum-web-components--shadow-dom).
   - Open the **Model** picker and inspect available **Adobe models** and **Partner models** at page scope.
   - **Check the active model first** — Firefly remembers the last model used, which may be a higher-cost **Partner model** from a previous session. Read the model name and credit cost before generating. Prefer an **Adobe Firefly model** for commercial or client work unless the user asks for a specific partner model or needs a capability only a partner model offers (then say so in the plan).
   - Select the model that best fits the user's request — match explicit model requests, or pick a model supporting required capabilities (e.g., Elements `@`-mentions, image references, photorealism, typography, or stylized art).
   - Re-check available settings after switching models, since resolution, quality/effort, aspect ratio, and reference support vary by model.
3. **Set aspect ratio, resolution, and quality (default to `720p` / `1K` / standard)**:
   - Open the **Aspect ratio** picker (observed `data-testid="ugi-aspect-ratio-picker"`) and choose the requested ratio (e.g., `16:9`, `1:1`, `9:16`, `4:3`, `3:4`). Note: attaching a reference image may lock aspect ratio to `Auto`.
   - **Default to `720p`** to keep generations fast and credit-efficient. Many image models name tiers by size instead (`512`, `1K`, `2K`, `4K`): there, `1K` is the default. Otherwise use the model's standard/default resolution and effort tier.
   - **Only** choose a higher resolution, quality, or effort setting (e.g., `1080p`, `2K`, `4K`, High/Ultra) when the user explicitly asks for high quality or a specific resolution/quality — then pick the nearest option supported by the selected model.
4. **Attach references or Elements (optional)**:
   - Use **References (N)** in the prompt bar to pick existing images directly from **Generation history** (no download/upload needed) or upload external local files, or select **Element** / type `@` in the prompt to insert a saved Element mention pill.
5. **Enter the prompt**:
   - Focus the prompt textbox (`Describe what you want to generate`), clear any existing draft (`Control+A`/`Meta+A` + `Backspace`), and insert the prompt text. Confirm **Generate** becomes enabled.
6. **Generate and wait for completion**:
   - **Close the settings popover explicitly** before touching the prompt: `Escape` may close only the inner picker menu and leave the popover open, where it intercepts prompt clicks. Click the **Generative settings** button again (or click an empty area outside), confirm the inner pickers are gone, then confirm the summary chip (e.g., `16:9 • 720p`), check the credit cost indicator if needed, then click **Generate** (observed `data-testid="ugi-generate-button"`).
   - Wait until loading placeholders clear **and** the generated `<img>` elements in the **newest** result card have decoded (`complete && naturalWidth > 0`). Cards are `role="article"` elements, not `<article>` tags — locate them with `getByRole('article')`.
7. **Review and deliver**:
   - Take a screenshot or inspect the results in the feed, history filmstrip (oldest → newest), or **Grid view** (newest-first).
   - Click **Show details** on a thumbnail to verify prompt, model, and resolution metadata.
   - When a local file is requested, select the result card and click **Download** in its toolbar (observed `toolbar-media-download`); for several results, select them in the **Generations** grid and use the selection toolbar's **Download** (may produce one `.zip`). Then move the files into the session working directory and report each path (see **Guardrails**).

## Handoffs to Other Firefly Apps

- **To Image Editor**: Scroll the result card to the top of the viewport, then click **Edit** on its toolbar (observed `data-testid="toolbar-image-editor"`; opens Image Editor with that image loaded) and switch to `firefly-image-editor`.
- **To Video Generate**: Use the result's **Generate video** action (seeds the image as the start keyframe) and switch to `firefly-video-generate`.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- Confirm before running large multi-prompt batches that consume significant generative credits.
- If a paywall, credit limit, or content-policy banner appears, stop and report the exact message to the user.
