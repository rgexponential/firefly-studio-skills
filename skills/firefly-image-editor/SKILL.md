---
name: firefly-image-editor
description: Edit images in Adobe Firefly Image Editor at https://firefly.adobe.com/image-editor using prompt-based editing, Generative Fill, Remove, Expand, Remove Background, Crop & Rotate, Relight, and Adjustments. Use when the user asks to edit, retouch, expand, crop, relight, or remove objects or backgrounds from an image in Adobe Firefly.
---

# Firefly Image Editor

Edit uploaded or generated images at `<base-url>/image-editor` (default `https://firefly.adobe.com/image-editor`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Open the editor either by:
   - Navigating directly to `<base-url>/image-editor` and uploading a local image from the empty state, **or**
   - Clicking **Edit** on a generated result in `/image-generate`.
2. Wait until the base image renders on the canvas and any empty-state overlay disappears.
3. Choose the edit tool, apply the edit, wait for the in-progress overlay to clear, and download or hand off the result.

## Loading an Image

- **From Generation history / Image Generate**: Pick any previously generated or edited image directly from **Generation history** (no download/upload needed), or click **Edit** on a result in `/image-generate`.
- **External local file**: On `/image-editor`'s empty state, click **Upload** and select the local image via the file chooser. Wait for the empty state to close and the image canvas to appear.

## Supported Edit Tools

Inspect the editor toolbar via accessibility snapshot to see the tools available for the current image:

| Goal | Tool | How to Operate |
| --- | --- | --- |
| Natural-language edit | **Prompt** | Expand the prompt bar if collapsed, pick the best model for the edit task (unless the user specifies one; do not downgrade for credits) and aspect ratio if needed in the **Generative settings** popover, clear & enter the edit instruction, click **Generate**. |
| Add or replace a region | **Generative Fill / Insert** | Select the brush/mask tool, paint or select the target area, enter a prompt describing what to insert, click **Generate**. |
| Erase unwanted objects | **Remove / Erase** | Paint over the unwanted object and click **Remove** / **Generate**. |
| Extend canvas / change ratio | **Expand** | Select **Expand**, pick an aspect ratio or drag corner handles, optionally add a prompt, click **Generate**. |
| Isolate subject | **Remove Background** | Click **Remove Background** and wait for the transparent cutout to complete. |
| Reframe or straighten | **Crop & Rotate** | Select **Crop & Rotate**, pick aspect ratio / rotation / flip controls, and apply. |
| Change lighting | **Relight** | Select **Relight**, adjust light position/intensity/diffusion/angle sliders, and apply. |
| Color & tone | **Adjust** | Select **Adjust** (when available), move Brightness/Contrast sliders, and apply. |

## Waiting & Verification

1. After triggering any generative edit, wait for the in-progress gradient overlay or progress bar to appear (if applicable) and then **completely disappear** (typically 10–60 seconds). Confirm completion structurally: a new entry is added and selected (`pressed`) in the **Media history** strip, and the header title updates to reflect the edit.
2. Take a screenshot of the canvas to verify the edit visually matches the user's request.
3. Use **Undo** / **Redo** in the editor header if an edit misses the mark before trying a refined instruction.
4. **Download only when a local file is requested**: click **Download** in the header to save with the current settings, or **More download options** → **Download options** to choose **PNG** (lossless; default) or **JPEG** (set **Quality**; smaller file), check the estimated **Size**, then click **Download**. Close the "Your download is complete" dialog. Then move it into the session working directory (see **Guardrails**).

## Handoffs to Other Firefly Apps

- **To Video Generate**: Use the editor's **Generate video** / **Image to video** action, or open `firefly-video-generate` and pick the edited image directly from **Generation history** (no download/upload needed).
- **Back to Image Generate**: Use the navigation bar to return to `/image-generate`.

## Guardrails

- **Downloads go to the session working directory**: the browser first saves to its Downloads folder or the browser tool's output folder (Playwright MCP: `.playwright-mcp/` or the path in `Downloaded file … to "…"`). That is not the destination: resolve the working directory (`pwd`) before clicking Download, move each file there without overwriting, confirm it is non-empty, and report its absolute path. See [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
- When entering text in the Prompt bar, focus the textbox, select all (`Control+A`/`Meta+A`) + `Backspace`, then insert text so input events fire cleanly.
- If a tool is unavailable for the current image or browser capabilities, inform the user and suggest the closest alternative (for example, using the **Prompt** tool for lighting or background changes).
