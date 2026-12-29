# Firefly Studio Browser Interaction Reference

Shared UI mechanics that apply across Adobe Firefly web apps (`https://firefly.adobe.com`).

## Browser Connection Preflight

Run this **before** planning prompts or touching Firefly. Every Firefly skill needs a live, controllable browser; never substitute HTTP fetches, `curl`, or screenshots of URLs.

1. **Detect a browser tool**: Look in your available tools for browser control — e.g., Playwright MCP (`browser_navigate`, `browser_snapshot`, `browser_click`), your harness's built-in browser tools (open page / read page / click), Chrome DevTools MCP, or a computer-use tool that can drive a browser.
2. **Pick the best tool when there are several**: If both a built-in harness browser and a Playwright (or other) MCP browser with a persistent profile are available, prefer the one already signed in to `<base-url>` — usually the persistent-profile MCP browser, which keeps the Adobe session (and completes single sign-on) across runs. Check sign-in in each before asking the user to sign in, and keep using the chosen tool for the whole pipeline.
3. **Smoke-test it**: Open `<base-url>` (default `https://firefly.adobe.com`) and read a snapshot or the page title. If it loads, continue to authentication below.
4. **If no browser tool exists or the smoke test fails** (server not started, browser not installed, tool errors):
   - **Stop** — do not start any Firefly step or spend credits.
   - Identify the user's harness and OS and check `node --version` / `npx --version`. If Node.js 18+ is unavailable, direct the user to `https://nodejs.org` to install it themselves.
   - **Show the exact setup command** for their harness from the table below.
   - **Setup is user-operated only**: Ask the user to perform the setup manually. The commands and configuration examples below are instructions for the user, not agent actions: do not execute setup commands, edit agent/MCP configuration, install dependencies, or start supporting services as part of this skill. For config edits, tell the user to back up the existing file and preserve other servers.
   - Tell the user to **restart or reload the agent session** (MCP servers load at startup), then re-run this preflight and resume the original request.
5. **If the browser binary is missing**, show the user `npx -y playwright install chrome` (or `npx -y playwright install chromium` with `--browser chromium` in the server args) for them to run manually. Stop until they confirm completion, then re-run this preflight.

Use a persistent, absolute profile path so the user signs in to Adobe only once — `$HOME/.firefly-browser-profile` (macOS/Linux) or `%USERPROFILE%\.firefly-browser-profile` (Windows). JSON/TOML configs do **not** expand `~` or `$HOME`; instruct the user to enter the fully expanded path.

| Harness | macOS / Linux | Windows (PowerShell) |
| --- | --- | --- |
| Claude Code | `claude mcp add -s user playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"` | `claude mcp add -s user playwright -- cmd /c npx -y @playwright/mcp@latest --user-data-dir "$env:USERPROFILE\.firefly-browser-profile"` |
| GitHub Copilot CLI | `copilot mcp add playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"` | `copilot mcp add playwright -- cmd /c npx -y @playwright/mcp@latest --user-data-dir "$env:USERPROFILE\.firefly-browser-profile"` |
| VS Code (Copilot Chat) | Built-in browser tools need no setup; or `code --add-mcp '{"name":"playwright","command":"npx","args":["-y","@playwright/mcp@latest","--user-data-dir","<absolute profile path>"]}'` | Same, with `"command":"cmd","args":["/c","npx",...]` |
| OpenAI Codex | `codex mcp add playwright -- npx -y @playwright/mcp@latest --user-data-dir "$HOME/.firefly-browser-profile"` (or edit `~/.codex/config.toml`) | `codex mcp add playwright -- cmd /c npx -y @playwright/mcp@latest --user-data-dir "$env:USERPROFILE\.firefly-browser-profile"` |
| Cursor | Add a `playwright` entry to `~/.cursor/mcp.json` | Add it to `%USERPROFILE%\.cursor\mcp.json` |
| OpenCode | Add a `playwright` entry under `mcp` in `opencode.json` (or `~/.config/opencode/opencode.json`) | Same file under `%USERPROFILE%\.config\opencode\` |

The full JSON/TOML snippets for Cursor, OpenCode, and Codex are in the repository README under **Browser Setup**.

## Authentication & Session Readiness

1. Navigate to the target route on the resolved base URL (`<base-url>/image-generate`, etc.) and wait for the page load event. Stay on that origin for every later step — opening the default host instead of the user's starts a separate, signed-out session.
2. **Let auth settle before interacting**: Firefly may paint its UI shell first and then redirect to an Adobe or corporate SSO sign-in host (for example `auth.services.adobe.com`, `auth-stg1.services.adobe.com`, `*.adobelogin.com`, or `adobe.okta.com`) a few seconds later, including multi-hop federated/SSO "Loading, please wait…" chains that can take ~20–25 seconds and return on their own. Poll the URL for ~5–30 seconds until it stays on the Firefly host before clicking anything — a click that lands mid-redirect will time out.
3. Confirm the URL is on the Firefly host (not an Adobe authentication host) and no **Sign in** button is blocking generation.
4. Confirm the signed-in profile avatar is visible in the top navigation bar.
5. If the user is signed out or a sign-in form **stays** visible (initially or mid-session after token expiry):
   - Do **not** ask for credentials or attempt scripted sign-in. Do not treat a transient loading/redirect screen as a sign-in request.
   - Save the current step/prompt in your notes, ask the user to complete sign-in in the open browser window, and resume from the same step once the Firefly workspace is visible.
   - Reuse that same browser tab/context (and encourage a persistent browser profile such as Playwright MCP `--user-data-dir`) so the session persists across runs.

## Locating Controls (Resilient to UI Changes)

Firefly's web UI evolves frequently. Locate controls in this order and never depend on a single brittle hook:

1. **Role + accessible name** (`getByRole('button', { name: 'Generative settings' })`, `getByRole('switch', { name: 'Audio' })`, `getByRole('textbox')`).
2. **Visible text or label** (`getByText('Download video')`, `getByLabel('Prompt')`).
3. **`data-testid` hints** mentioned in these skills (for example `ugi-generate-button`). Treat them as *observed hints that may be renamed*; use them only when role/label is ambiguous.
4. **Never** rely on CSS classes, DOM depth, `nth-child`, or pixel coordinates except as a last resort for canvas/timeline drag targets.

If a label, route, or test ID named in a skill is missing, take a fresh scoped snapshot, find the equivalent control by role/text, continue, and tell the user the UI differed from the skill so the skill can be updated.

**Shadow DOM**: Playwright locators (`getByRole`, `getByText`, `getByTestId`, CSS locators) pierce open shadow roots, but raw `document.querySelectorAll(...)` / `textContent` inside `page.evaluate` do **not** — they silently miss content inside Firefly's web components. Prefer locators over in-page DOM scripting. When matching multi-job result cards inside `page.evaluate` (for example on `/video-generate`, where `article.textContent` misses prompt text inside Shadow DOM), walk open shadow roots recursively:

```js
function getDeepText(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
  let text = node.shadowRoot ? getDeepText(node.shadowRoot) : '';
  for (const child of node.childNodes) text += ' ' + getDeepText(child);
  return text.replace(/\s+/g, ' ').trim();
}
```

**Iframes**: Some apps (notably the Timeline editor) render their workspace inside an embedded iframe. Use a frame locator for controls inside it; the outer shell (top navigation, top-level **Download**/**Share** triggers) stays in the main page.

## Spectrum Web Components & Shadow DOM

Firefly is built with Adobe Spectrum Web Components (`sp-picker`, `sp-menu-item`, `sp-slider`, `sp-action-button`, `sp-overlay`). Keep these behaviors in mind:

- **Prefer accessible roles and labels** (`role="textbox"`, `role="button"`, `role="listbox"`, `role="slider"`, `role="menuitem"`, visible text) from the accessibility snapshot rather than brittle CSS classes.
- **Generative settings popover**: On Image Generate, Video Generate, and the Image Editor prompt bar, Model, Aspect ratio, Resolution, Duration, and Audio are grouped behind a single **Generative settings** button (observed `data-testid="ugi-generative-settings-button"`; its chip shows a summary such as `16:9 • 720p • 8s`). The button **toggles** a popover, so first check whether the inner pickers are already visible (observed `ugi-aspect-ratio-picker`, `ugi-resolution-picker`, `ugi-duration-picker`) and click the button only if they are not — clicking an open popover closes it. Narrow or older layouts may show these pickers inline; use whichever is present. After changing settings, close the popover by clicking the **Generative settings** button again or clicking an empty area outside — `Escape` may close only the open picker menu and leave the popover covering the prompt box. Confirm the inner pickers are hidden and verify the summary chip before clicking the prompt.
- **Portaled picker menus**: When you open a dropdown (`sp-picker`, such as the Model, Aspect Ratio, Resolution, or Language picker), its menu items are portaled to the document root inside a visible `role="listbox"` / `sp-menu-item` list. Search at page scope for the open option, not inside the trigger button.
- **Hover + focus for nav flyouts**: In the left Primary navigation rail (`Image`, `Video`, `Audio`), hover and focus the category link to open its flyout menu before clicking a destination menu item (or navigate directly by URL).
- **Floating prompt bar occlusion**: The prompt bar floats over the bottom of the results feed. Before clicking a result card, thumbnail, or its toolbar, scroll it to the top of the viewport (`element.scrollIntoView({ block: 'start' })`) — `scrollIntoViewIfNeeded()` can leave it underneath the bar. If a click is intercepted, scroll again rather than force-clicking.
- **Hidden duplicate copies — always target the visible one**: Firefly often mounts the same control more than once (desktop and mobile layouts, plus pre-rendered menus) and hides the extras with CSS. On the audio apps this covers the result panel **and** the prompt tag inputs, duration fields, **Generate**, and download menu items. `.first()` frequently resolves to a hidden copy and times out with "element is not visible". Filter every locator to visible elements (Playwright `locator.filter({ visible: true })`, `>> visible=true`, or `:visible`), and if a locator still matches several visible elements, scope it to the visible panel or open menu.
- **Result cards are `role="article"` in a virtualized feed**: Feed cells on Image and Video Generate are elements with `role="article"`, not native `<article>` tags — use `getByRole('article')` (a CSS `article` selector can match nothing). The feed is **virtualized** and often keeps only a small window (e.g., ~3 cards) mounted in the DOM, so `articles.count() > beforeCount` can time out and `articles.last()` can select the wrong card in multi-generation loops. Identify the new card by snapshotting existing `img.src` (or `<video>` `src`) values before clicking **Generate** and matching an unseen `src` and/or the prompt's `<img alt>` prefix.
- **Disabled `<overlay-trigger>` around `ugi-generate-button`**: After inserting prompt text, Spectrum may keep `disabled` on `ugi-generate-button` and its wrapping `<overlay-trigger>` briefly; clicking immediately can hang until timeout because `<overlay-trigger>` intercepts pointer events. Poll `btn.evaluate(el => el.hasAttribute('disabled'))` until it clears before clicking.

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

Never treat a mounted placeholder card or an enabled toolbar button as a finished asset. Scope every check to the **specific result card** you generated (loading placeholders are also `role="article"` but marked `aria-busy="true"`), not the whole page. Because the feed is virtualized, do not wait on `articles.count() > beforeCount` or assume `articles.last()` is the new result:

- **Images**: Snapshot existing `img.src` values before clicking **Generate**, then wait for loading spinners/gradient overlays to disappear **and** match the new card by an unseen `img.src` + `<img alt>` prefix (Firefly populates `alt` with the start of the prompt) with `complete === true && naturalWidth > 0`. Typical wait: 10–45 seconds.
- **Videos**: Wait until a `<video>` element is mounted **inside the target result card** and its metadata has loaded (`readyState >= 1` and `duration > 0`). Do **not** use the **Download** button's enabled state — it can be enabled while the clip is still rendering. Typical wait: 45–180 seconds depending on model and duration.
- **Image Editor edits**: Wait for the in-progress gradient overlay to disappear, the canvas to settle, and a new selected entry to appear in the **Media history** strip (the header title also updates to the edit). Typical wait: 10–60 seconds.
- **Audio (Music, Speech, Sound Effects)**: Wait for the generating indicator to clear and the waveform player(s) + Download button(s) to become visible. On Speech, some models (such as ElevenLabs v3) render a waveform player without a light-DOM `<audio>` tag — verify completion by checking that the processing message has cleared, a new entry appeared in the history carousel (`[aria-label="Carousel items"] [role="listitem"]`), and the visible **Download** button is enabled. Typical wait: 15–90 seconds.

Poll with short intervals (2–5 seconds) using targeted locator checks rather than repeated full-page snapshots.

**Avoid MCP timeouts on long waits (single wait or submit-batch → Grid view)**: Never wait for multiple generations inside a single `run_code` / browser tool call — chaining waits risks hitting the ~60-second MCP request timeout (`McpError -32001`). Either submit and wait for one generation per call, or for multi-image/video sets queue prompts ~2 seconds apart in one call and switch to **Grid view** in a follow-up call to verify decoded items and download via `media-grid-item-download` (`el.click()` avoids floating prompt-bar occlusion). If a tool call does time out while waiting, the page continues generating in the background — inspect the page for the finished result rather than clicking **Generate** again.

**Re-runs on the same page**: When a page shows one result in place (audio apps, Quick actions, Image Editor), the previous output, its player, and its **Download** button stay mounted while the next run is generating, so "result visible" checks pass immediately on the old output. Before clicking **Generate** again, record something that identifies the current result (the result image/audio `src`, the variation count, or the newest card's position), and wait until it changes.

## Quick Actions (`/quick-actions/...`)

Single-purpose Quick action pages (for example a product-ad B-roll or text-to-speech page) work differently from the main generate apps:

- **Inputs**: Some accept only a **local upload** with no Generation history picker. Download the Firefly asset into the working directory first (the one allowed exception to the Generation history rule — see [Downloads](#downloads-always-to-the-session-working-directory)), then upload that file.
- **Cost and models**: A run can cost a large fixed number of credits, may use partner models, and may offer no cheaper `720p` draft. Read the cost shown next to the button and get explicit approval before running.
- **Keep the tab open**: Some pages warn that closing or navigating away during generation loses progress. Do not navigate, reload, or reuse the tab until the result appears.
- **Fixed outputs**: Outputs may have a fixed length and shot count (e.g., an 8-second multi-shot video). Plan the edit around that length rather than assuming it can be extended.
- **Running again (more styles or retries)**: After the first result, the main button usually relabels to **Generate again** (a few pages, such as background removal, keep their original label). Match it by role with either name (e.g., `/^Generate( again)?$/i`) instead of an exact `Generate`. The previous result image (observed `alt="Generated result"`) and its **Download** stay mounted during the next run: record the current result's `src` before clicking and wait until it changes before reviewing or downloading.

## Uploading Local Files

Trigger the page's upload button (e.g., **Upload** → **Your device**, or a keyframe/reference drop zone) and attach the local file path through the browser's file-chooser handler. Verify the thumbnail preview appears before generating. Upload only files the user provides or files a control cannot take from **Generation history**.

- **Playwright MCP file-chooser pitfall**: Calling `page.waitForEvent('filechooser')` inside a `run_code` call can hang because Playwright MCP intercepts native file choosers into its separate file-upload modal tool. Where a file `<input>` is mounted in the prompt bar (observed `input#file-input`), calling `setInputFiles(singleFilePath)` directly avoids the modal hang. Note that `input#file-input` is single-file only — attach multiple references one file at a time.

## Downloads (Always to the Session Working Directory)

### When to Download

Download only when the user wants a local file, a control accepts only local files (some Quick actions), or the final assembly runs locally with ffmpeg. Never download just to hand an asset to another Firefly app — pick it from **Generation history** instead.

### Where Files Go

Every download ends up in the **session working directory**: the directory your agent session runs in (`pwd` on macOS/Linux, `Get-Location` in PowerShell, or the workspace root your harness reports). Resolve its absolute path **before** clicking Download.

- Save directly in the working directory unless the user names a subfolder. Local ffmpeg assembly uses its own subfolder inside it (see [FFMPEG.md](../firefly-video-editor/FFMPEG.md#2-gather-inputs)).
- Keep Firefly's file name (it usually contains the prompt). If a file with that name already exists, add a suffix (`-2`, `-3`, …); never overwrite.
- A file left in the browser's Downloads folder or a browser-tool output folder does **not** count as delivered; move it.

### Capturing the File by Browser Tool

| Browser tool | Where the browser saves it | How to get it into the working directory |
| --- | --- | --- |
| Playwright MCP | Its output folder — `--output-dir` if configured, otherwise `<workspace root>/.playwright-mcp/`. The click's tool result lists `Downloaded file <name> to "<path>"`. | Move the reported file into the working directory with a shell tool (`mv` / `Move-Item`). Without a shell tool, save it directly with the run-code tool: `const [d] = await Promise.all([page.waitForEvent('download'), <click the Download control>]); await d.saveAs('<absolute working dir>/' + d.suggestedFilename());` |
| VS Code integrated browser / built-in harness browser, Chrome DevTools MCP, computer use, or the user's own browser | The browser's default Downloads folder (`~/Downloads`, `%USERPROFILE%\Downloads`) | Clicking **Download** saves directly to `~/Downloads/` **without** firing Playwright's `page.waitForEvent('download')` (awaiting it will time out). See **Faster & reliable downloads** below, or poll `~/Downloads/` for the newest matching file created after the click (ignoring `.crdownload`/`.part`) and move it into the working directory. |

**Faster & reliable downloads (especially in VS Code's integrated browser)**:

- **Image & Video**: Instead of clicking **Download** and waiting for the browser's download manager (or fighting virtualized-feed scrolling), read the presigned `img.src` or `video.currentSrc` from the loaded result card and download it directly into the session working directory with `curl -sL -o "<working dir>/<filename>" "<url>"` (PowerShell: `Invoke-WebRequest -Uri "<url>" -OutFile "<working dir>\<filename>"`). Verify the file is non-empty and matches the expected media type.
- **Speech, Music & Sound Effects**: Click the visible **Download** button (or trigger `<a download>` on the `<audio>` `blob:` URL) and **poll `~/Downloads/`** for the newly created file instead of awaiting `page.waitForEvent('download')`, then move it into the session working directory.

If you cannot move files (no shell and no run-code tool), tell the user the exact path the browser saved to and ask them to move it.

### Download Controls by Operation

Labels and test IDs are observed hints; find the equivalent control if they change.

| Operation | Control | Result |
| --- | --- | --- |
| Image Generate result | Select the result card → **Download** in its toolbar (observed `toolbar-media-download`) | One image file per result, named after the prompt |
| Video Generate result | Result card → **Download** (same toolbar) — only after the `<video>` has loaded | One `.mp4` |
| Several results at once | Select them in the **Generations** grid → **Download** in the selection toolbar | A single `.zip` (when bulk ZIP is enabled) or one file per item — unzip into the working directory if the user wants loose files |
| Image Editor | Header **Download** saves with current settings; **More download options** opens **Download options** (Format **PNG**/**JPEG**, **Quality** for JPEG, estimated **Size**) → **Download** | `.png` (lossless, default for PNG sources) or `.jpg`; close the "Your download is complete" dialog afterwards |
| Music | **Download** (observed `music-generation-download-button`) opens a menu → the **visible** **Download music** item (observed `download-soundtrack-option`; hidden copies exist) | `Track <N> - <prompt>.wav`. When scoring an uploaded video, a video-with-music option renders an `.mp4` first (slower) |
| Speech | **Download** on the visible result panel | One audio file (typically `.wav`) |
| Sound effects | Variation's **Audio actions** (`…`) menu → the **visible** **Download** item | `Firefly_audio_<prompt>_variation<N>.wav` |
| Timeline export | Outer-page **Download** → **Download video** inside the editor iframe | `.mp4` served from a time-limited link; may not raise a browser `download` event (see below) |
| Clip Video Editor | **Download** in the clip editor | `.mp4` |
| Quick action | **Download** on the result | File named after the Quick action or prompt |
| Elements | No file download — Elements are references used inside Firefly | — |

### Verifying a Download

1. Confirm the file exists in the working directory, is non-empty, has the expected extension, and is not a partial download.
2. For media, optionally check it with `ffprobe` (duration, resolution, audio stream) when available.
3. Report the absolute path of every downloaded file and the asset it came from (app, prompt, model).

**No `download` event or no file**: Start waiting for the download **before** clicking, and allow up to a minute — Firefly often fetches the whole file before the browser download begins. Exports started inside an iframe or rendered client-side may not emit a browser automation `download` event at all. Wait for Firefly's in-app success message (for example "Your video is now downloading"), then look for the new file in the browser tool's output folder and the Downloads folder and move it as above. If the success message appears but no file arrives, the automated browser may have blocked or aborted the download: retry once, then check the browser's download list. If it still fails and your browser tool shows network requests, fetch the export's time-limited file URL directly into the working directory (e.g., `curl -L -o "<working dir>/<name>.mp4" "<url>"`) before it expires; otherwise ask the user to click the download in their own browser window and tell you where it saved.

**Audio results — save from the player**: If a Music, Speech, or Sound effects download produces no file (first confirm you clicked the *visible* menu item), save the result straight from its `<audio>` player. Note that `<audio>` elements on Music and Sound Effects often live inside Shadow DOM with `0×0` bounding boxes — both raw `document.querySelectorAll('audio')` and `.filter({ visible: true })` can miss them. Query via Playwright's shadow-piercing `page.locator('audio')` without `.filter({ visible: true })` (or walk open shadow roots) and pick the loaded element (`readyState >= 1 && duration > 0`) with an unseen `currentSrc || src`:

- **`blob:` URL** (already loaded in the page): with the run-code tool, click a temporary `<a download>` link. Under Playwright MCP, capture it with `page.waitForEvent('download')`; in VS Code's integrated browser (where `waitForEvent('download')` does not fire), trigger the `<a download>` click without `waitForEvent('download')` and poll `~/Downloads/` for `<name>.wav`, then move it into the working directory:

  ```js
  const srcs = await page.locator('audio').evaluateAll(els =>
    els.filter(a => (a.currentSrc || a.src) && a.readyState >= 1 && a.duration > 0)
       .map(a => a.currentSrc || a.src)
  );
  const src = srcs[0]; // pick the chosen variation (or filter out previously seen URLs)
  // Playwright MCP:
  const [d] = await Promise.all([
    page.waitForEvent('download'),
    page.evaluate(([url, name]) => { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); }, [src, '<name>.wav']),
  ]);
  await d.saveAs('<absolute working dir>/<name>.wav');
  ```

- **`https:` URL** (a time-limited link): browsers ignore a link's file name for other sites, so fetch it directly before it expires — `curl -L -o "<working dir>/<name>.wav" "<url>"` (PowerShell: `Invoke-WebRequest -Uri "<url>" -OutFile "<working dir>\<name>.wav"`).

Name the file as Firefly would (see the table above) and verify it as usual.

## Error, Credit & Paywall Handling

- **Cost indicator**: Do **not** pause, warn, or downgrade model/resolution to conserve credits on standard generations (Image, Image Editor, Speech, Music, Sound Effects) unless the user explicitly asks to track or cap credit spend. If the user asks about cost — or before running high-fixed-cost `/quick-actions` — read the `Generation cost` button/chip (e.g., `"Uses N credits"`) next to **Generate**.
- **Credit-cost confirmation modal**: Some generations (notably Speech and higher-cost models) open a blocking confirmation dialog (`Cancel` / `Continue`, observed `data-testid="credit-cost-dialog-confirm-button"`) right after clicking **Generate**. Check for it immediately after submitting — waiting for synthesis without dismissing it will time out. Click **Continue** automatically unless the user explicitly asked to review or limit credit spend.
- **Paywall / quota reached**: If an upgrade or paywall dialog opens, stop immediately and inform the user.
- **Generation failure / policy block**: Read the exact text from the error banner or toast. If it's a content-guideline or prompt issue, suggest a revised prompt and confirm before retrying; if it's a transient network error, retry at most once unless asked.

## Snapshot Hygiene & Tab Recovery

- **Keep snapshots small**: Firefly feeds and editors produce very large accessibility snapshots. Prefer targeted locator queries scoped to the prompt bar, the newest result card, or the active panel; take a full snapshot only when you need to rediscover the page layout.
- **Lost tab or page handle**: If the browser tab/page handle closes or expires during a long wait, do not restart the pipeline. Reopen the same route (or Timeline project URL); finished and in-progress generations persist in **Generation history**, and Timeline projects are saved to the cloud. Resume from the last verified step instead of regenerating.
