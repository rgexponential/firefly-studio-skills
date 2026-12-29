---
name: firefly-studio
description: Operate Adobe Firefly (https://firefly.adobe.com) in a browser to complete single-app or multi-app creative workflows across Image, Video, Image Editor, Music, Speech, and Sound Effects. Use when the user wants to create, edit, animate, score, or narrate creative assets in Adobe Firefly or move assets between Firefly apps.
---

# Adobe Firefly Studio Operator

Operate Adobe Firefly in a browser to fulfill end-to-end creative goals across Firefly's apps.

## Quick Start

0. **Verify the browser connection first**: Confirm a browser-control tool is available and can open the base URL. If not, stop and show the user the setup instructions for their harness/OS to perform manually; do not install dependencies or configure the integration yourself — see [Browser Connection Preflight](REFERENCE.md#browser-connection-preflight).
1. **Resolve base URL once, then keep it**: Default to `https://firefly.adobe.com`. Override only if the user gives a Firefly URL on another host or `FIREFLY_BASE_URL` is set — use that URL's origin (scheme + host). Every route in every app skill (`<base-url>/image-generate`, `/generate/music`, `/timeline`, …) stays on that **same origin** for the whole pipeline; never switch to the default host mid-run, because each host has its own sign-in session.
2. **Open or reuse a browser tab** at the target route. Prefer reusing an existing Firefly tab — and, when several browser tools are available, the one already signed in on that origin — so the user's session persists.
3. **Verify authentication**: If the page redirects to an Adobe sign-in screen or shows a **Sign in** button, pause and ask the user to sign in interactively in the browser. Never request, store, or type user passwords.
4. **Delegate to the matching app skill** for each step of the creative plan.

## App Routing Map

| Creative Goal | Route | Skill to Load |
| --- | --- | --- |
| Generate images from text or references | `/image-generate` | `firefly-image-generate` |
| Generate videos from text or keyframes | `/video-generate` | `firefly-video-generate` |
| Edit, fill, remove, expand, crop, or relight images | `/image-editor` | `firefly-image-editor` |
| Assemble clips/images/audio (Timeline, or local ffmpeg for basic edits) or generatively edit/upscale a video clip | `/timeline` (or **Edit** on a video) | `firefly-video-editor` |
| Create or reference reusable Characters, Locations, and Objects (`@`-mentions) | Elements panel (`/image-generate`, `/video-generate`) | `firefly-elements` |
| Generate background music tracks | `/generate/music` | `firefly-music-generate` |
| Generate narration or voiceover | `/generate/speech` | `firefly-speech-generate` |
| Generate sound effects (optionally synced to video) | `/generate/sound-effects` | `firefly-sound-effects` |

Additional routes reachable from Primary navigation when needed: `/quick-actions` (Quick actions — read [REFERENCE.md](REFERENCE.md#quick-actions-quick-actions) first: local-upload inputs, high fixed credit costs, keep the tab open, and reruns where **Generate** becomes **Generate again** while the previous result stays on screen), `/boards` (Boards), and **Files** / **Generations** history.

## Multi-App Orchestration Workflow

1. **Plan & pick the best model and quality for the task**:
   - **Single-asset request**: Execute directly after verifying settings.
   - **Multi-app or multi-variation pipeline**: State a brief step-by-step plan (apps, models, prompts, settings, and number of generations). Do not pause to gate on credits for standard generations unless the user explicitly asks to limit/track credit spend or specifies a model/tier (still confirm high-fixed-cost `/quick-actions` runs).
   - **Non-video generations (Image, Image Editor, Speech, Music, Sound Effects)**: Inspect the available models in the picker and choose the **best model appropriate to the task or domain** (e.g., photorealism vs. 3D realistic renders, typography, stylized art, Elements `@`-mentions, or target language/expressiveness) unless the user specifies a model. Choose **quality and resolution for the best result** appropriate to the deliverable. Do **not** worry about credits or downgrade model/resolution to save credits unless the user explicitly asks or specifies a model/tier.
   - **Video generations (`/video-generate`)**: Unless the user specifies another model, choose between **Omni Flash 1.2**, **Seedance 2.5**, and **Kling 4.0** based on the required capabilities (keyframes, references/Elements, motion fidelity, native audio, duration, aspect ratio), and select resolution/quality for the best result.
   - **Multi-scene visual continuity**: On Elements-capable models, create reusable Semantic Elements (`firefly-elements`) for each recurring **Character**, **Location**, and **Object** (including via a result card's **Reuse as element** toolbar action) and compose scenes with inline `@`-mention pills so you can swap locations without losing characters or props; fall back to one anchor image reference per recurring location when a model lacks Elements support, and attach a prior frame directly as a reference for exact same-camera match-cuts. Generate full-frame stills at full resolution rather than packing shots into 2×2 grid sheets, and use generative video for organic character/ambient motion while reserving a clean background plate + isolated solid-chroma sprite for beats needing strict screen direction or timed physics.
2. **Carry assets forward via Generation history (no download/re-upload)**:
   - Every image, edit, video, music track, speech clip, and sound effect generated in Firefly is automatically saved in **Generation history**.
   - Reuse prior Firefly outputs by picking them directly from **Generation history** (or using in-app **Edit** / **Generate video** / **Add to timeline** actions) — do **not** download and re-upload assets that already live in Firefly.
   - Only upload from the local device for external files the user provides, and only download when the user wants local deliverables, a specific control only accepts local files, or the final assembly runs locally with ffmpeg.
   - **Every download goes to the session working directory**: resolve its absolute path first, use the operation's download control, then move the file there from the browser's Downloads folder or the browser tool's output folder and verify it — see [Downloads](REFERENCE.md#downloads-always-to-the-session-working-directory).
   - **Final assembly**: For basic joins, image/slideshow + audio, music/voiceover mixing, trims, and fades, use local ffmpeg when it is installed and capable (apply `loudnorm` at `-16 LUFS` / `-1.5 dBTP` when mixing Firefly Speech, Music, and SFX stems, as raw stem levels vary widely); use the Firefly Timeline for advanced multi-track edits, styled titles, or when the result should stay editable in Firefly (see `firefly-video-editor` → **Choose the Assembly Path**).
3. **Select variations intentionally**: When a step produces multiple variations (e.g., 4 images or 4 audio tracks), inspect them via screenshot or playback metadata, pick the strongest match to the brief (or pause for user choice when the user asked to review between steps), and note which variation was chosen.
4. **Verify & summarize deliverables**: Wait until loading overlays clear and media decodes before advancing. Report every output produced, the prompt/model/settings used, and the absolute path of every downloaded file.
5. **Handle blockers gracefully**: If a paywall, credit-limit dialog, content-policy warning, or error banner appears, stop retrying and report the exact message to the user.

## Navigation & Browser Interaction Rules

- **Prefer direct route navigation** (`<base-url>/image-generate`, etc.) over hunting through flyout menus; fall back to Primary navigation (`Image`, `Video`, `Audio` flyouts) when switching within the active shell.
- **Inspect before acting** — take an accessibility snapshot of the current page before clicking or typing, because Firefly apps adapt controls per selected model.
- **Never sleep blindly** — poll for visible controls, hidden loading indicators, and decoded media.
- **Let sign-in redirects settle** — Firefly can paint and then redirect to Adobe sign-in a few seconds later; wait until the URL stays on the Firefly host before clicking, and only pause for the user if a sign-in form remains.
- **Expect the UI to evolve** — locate controls by role and accessible name first, visible text second, and `data-testid` hints last. Labels and test IDs in these skills are observed hints; if one is missing, find the equivalent control, continue, and tell the user what changed.
- **Recover, don't restart** — if the browser tab is lost mid-pipeline, reopen the route or project URL; finished work persists in **Generation history** and cloud-saved Timeline projects.

## Deep Reference & Examples

- Detailed browser interaction patterns (browser connection preflight, auth settling, resilient locators, Shadow DOM, iframes, the Generative settings popover, portaled pickers, rich prompt inputs, sliders, readiness checks, per-operation download controls and the working-directory rule, tab recovery): see [REFERENCE.md](REFERENCE.md).
- Complete multi-app creative pipeline walkthroughs: see [EXAMPLES.md](EXAMPLES.md).
