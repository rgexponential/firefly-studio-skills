---
name: firefly-elements
description: Create, browse, search, filter, and reference reusable Elements (characters, locations, and objects) via @-mentions in Adobe Firefly. Use when the user wants consistent characters, objects, or locations across multiple Firefly generations or asks to manage Elements.
---

# Firefly Elements

Create, organize, and reference reusable **Characters**, **Locations**, and **Objects** across generations in Adobe Firefly (`<base-url>/image-generate` and `/video-generate`; default base URL `https://firefly.adobe.com`).

## Quick Start

> **Prerequisite:** A working browser connection. If no browser-control tool is available, stop and follow the [Browser Connection Preflight](../firefly-studio/REFERENCE.md#browser-connection-preflight): share the setup instructions for the user to perform manually. Do not install dependencies or configure browser-control integrations as part of this skill.

1. Open `/image-generate` (or `/video-generate`) and verify a **model that supports Elements** is selected — Elements entry points are hidden when the active model does not support Element references.
2. Open the **Elements** tab in the left assets panel to browse/create Elements, or type `@` / click **Elements** in the prompt bar to insert one into a prompt.

## Managing Elements (Assets Panel)

1. Open the **Elements** tab in the side assets panel.
2. **Search & filter**:
   - Click the search toggle and type into the **Search** box to find an Element by name.
   - Use the type filter picker to filter by **All**, **Character**, **Location**, **Object**, or **Samples**.
   - Use the sort/filter menu to sort by modified date or display name.
3. **Create a new Element**:
   - **From a result card (fastest)**: Click **Reuse as element** on a generated image's toolbar (observed `data-testid="toolbar-semantic-element-create"`) to promote it straight into a Character, Location, or Object Element.
   - **From the Elements panel**: Click **Create**, pick reference image(s) directly from **Generation history** (no download/upload needed) or upload external local files via the file chooser, enter a clear display name, choose the type (**Character**, **Object**, or **Location**), and wait until the new Element card appears ready in the library.
   - For multi-scene stories, create separate Elements per recurring **Character**, **Location** (e.g., exterior and interior separately), and key **Object** so prompts can mix and swap them cleanly across `/image-generate` and `/video-generate`.
4. **Edit, use, or delete an Element**:
   - Hover over an Element card and open its **More actions** (`...`) menu to choose **Use** (inserts it into the active prompt), edit its details, or delete it.

## Referencing Elements in Prompts (`@`-Mentions)

1. In the prompt bar (with an Elements-capable model selected), either:
   - Type `@` in the prompt textbox to open the Element suggestion menu, **or**
   - Click the **Elements** button (or **References → Element**) to open the Elements picker / browse modal.
2. Select the desired Element(s). Confirm each selected Element appears as an inline **mention pill** inside the prompt text (not plain unlinked text).
3. Write the rest of the scene prompt around the `@Element` pill(s) and click **Generate**.

## Guardrails

- If the **Elements** button or `@`-mention menu does not appear, switch to a model that supports Element mentions first rather than assuming Elements are unavailable.
- Never delete an existing Element unless the user explicitly asks to delete it.
