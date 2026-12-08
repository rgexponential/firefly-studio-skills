# Local Assembly with ffmpeg

Recipes for basic video / image + audio assembly with a locally installed `ffmpeg`. Use them only when [SKILL.md](SKILL.md#choose-the-assembly-path) selects the local path; use the Firefly Timeline for anything advanced.

## 1. Capability Check

Run once per session (needs a shell tool):

```bash
ffmpeg -hide_banner -version
ffprobe -hide_banner -version
ffmpeg -hide_banner -encoders | grep -E "libx264|aac"
ffmpeg -hide_banner -filters | grep -E "xfade|acrossfade|amix|sidechaincompress|loudnorm|afade"
```

On Windows, replace `grep -E "a|b"` with `findstr "a b"`.

- Required: `ffmpeg`, `ffprobe`, the `libx264` and `aac` encoders.
- Required only for the matching recipe: `xfade`/`acrossfade` (crossfades), `sidechaincompress` (ducking), `loudnorm` (loudness), `drawtext` (text overlays — often missing; prefer Timeline for titles).
- **Missing?** Do not install silently. Offer the command and ask: macOS `brew install ffmpeg`, Debian/Ubuntu `sudo apt install ffmpeg`, Fedora `sudo dnf install ffmpeg`, Windows `winget install Gyan.FFmpeg` (then open a new terminal). If the user declines, use the Firefly Timeline.

## 2. Gather Inputs

1. Download only the Firefly assets the edit needs into the session working directory, using each operation's download control and moving files out of the browser's Downloads or output folder — see [Downloads](../firefly-studio/REFERENCE.md#downloads-always-to-the-session-working-directory).
2. Create a fresh folder **inside the working directory** (e.g., `firefly-assembly/<project>/`), copy the downloads into it with short ordered names (`clip_1.mp4`, `music.wav`, `voice.wav`), and run every command from that folder. Never modify or overwrite the downloaded originals.
3. Inspect every input:

   ```bash
   ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels -of compact clip_1.mp4
   ```

   Record duration, resolution, frame rate, and whether an audio stream exists. Compute offsets (crossfades, fades, delays) from these durations and write them into commands as literal numbers — this keeps commands identical on macOS, Linux, and Windows.

## 3. Normalize Clips to One Spec

Concatenation and transitions need identical resolution, frame rate, pixel format, and audio layout. Choose the target from the sources (do not upscale — e.g., `1920:1080` / `1080:1920` for 1080p sources, or `1280:720` / `720:1280` / `720:720` for 720p sources). Examples below use 16:9 at 30 fps.

Clip **with** audio:

```bash
ffmpeg -n -i clip_1.mp4 -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart norm_1.mp4
```

Clip **without** audio (adds silence so it can be joined):

```bash
ffmpeg -n -i clip_2.mp4 -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart norm_2.mp4
```

Still image held for 3 seconds (slideshow segment):

```bash
ffmpeg -n -loop 1 -framerate 30 -t 3 -i image_1.png -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p" -c:v libx264 -tune stillimage -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart norm_3.mp4
```

## 4. Assembly Recipes

**Join clips end to end** (after normalizing). Create `list.txt`, then concatenate without re-encoding:

```bash
printf "file '%s'\n" norm_1.mp4 norm_2.mp4 norm_3.mp4 > list.txt
ffmpeg -n -f concat -safe 0 -i list.txt -c copy -movflags +faststart joined.mp4
```

PowerShell: `"file 'norm_1.mp4'","file 'norm_2.mp4'","file 'norm_3.mp4'" | Set-Content -Encoding ascii list.txt`

**Crossfade two clips** (`offset` = first clip duration − fade duration; here 4.0 − 0.5):

```bash
ffmpeg -n -i norm_1.mp4 -i norm_2.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=3.5,format=yuv420p[v];[0:a][1:a]acrossfade=d=0.5[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart xfade.mp4
```

**Still image + narration or music** (video lasts as long as the audio):

```bash
ffmpeg -n -loop 1 -framerate 30 -i image.png -i voice.wav -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p" -c:v libx264 -tune stillimage -crf 20 -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart still.mp4
```

**Replace the soundtrack** (add `-stream_loop -1` before `-i music.wav` if the music is shorter than the video):

```bash
ffmpeg -n -i joined.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart replaced.mp4
```

**Music bed under existing audio** (keeps native dialogue; music at 25% with a 2 s fade-out starting at video duration − 2, here 15 − 2):

```bash
ffmpeg -n -i joined.mp4 -i music.wav -filter_complex "[1:a]volume=0.25,afade=t=out:st=13:d=2[m];[0:a][m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart bed.mp4
```

**Voiceover starting at 1 s with music ducked under it** (replaces the clip's own audio):

```bash
ffmpeg -n -i joined.mp4 -i voice.wav -i music.wav -filter_complex "[1:a]adelay=1000:all=1,aresample=48000,aformat=channel_layouts=stereo,apad[vo];[vo]asplit=2[vo1][vo2];[2:a]volume=0.6,aresample=48000[m];[m][vo2]sidechaincompress=threshold=0.05:ratio=8:attack=20:release=300[duck];[vo1][duck]amix=inputs=2:duration=shortest:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ducked.mp4
```

**Trim** (start at 2 s, keep 4 s; re-encodes for frame accuracy):

```bash
ffmpeg -n -ss 2 -i joined.mp4 -t 4 -c:v libx264 -crf 20 -c:a aac -b:a 192k -movflags +faststart trimmed.mp4
```

**Fade in/out + loudness normalize for social delivery** (fade-out start = duration − 0.5):

```bash
ffmpeg -n -i joined.mp4 -vf "fade=t=in:st=0:d=0.5,fade=t=out:st=14.5:d=0.5" -af "afade=t=in:st=0:d=0.5,afade=t=out:st=14.5:d=0.5,loudnorm=I=-16:TP=-1.5:LRA=11" -c:v libx264 -crf 20 -c:a aac -b:a 192k -ar 48000 -movflags +faststart final.mp4
```

> **Mixing Firefly audio stems**: Raw Firefly Speech, Music, and Sound Effects stems vary widely in loudness and peak level (for example, SFX stems can range from ~`-35 LUFS` ambient beds to `-10 LUFS` impacts peaking at `0.0 dBTP`, while Speech sits around `-21 LUFS`). Always apply `loudnorm=I=-16:TP=-1.5:LRA=11` (either per-stem before mixing or on the final mix) when assembling Firefly audio locally so levels stay balanced and clip-free.

## 5. Verify the Output

```bash
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,sample_rate,channels -of compact final.mp4
ffmpeg -v error -i final.mp4 -f null -
ffmpeg -n -v error -ss 1 -i final.mp4 -frames:v 1 check_1s.png
```

- Duration, resolution, and audio stream match the plan, and the decode pass prints no errors.
- View one or more extracted frames (and listen to the start of the audio if possible) to confirm order, framing, and sync.
- Report the absolute path of the final file, the inputs used (with their Firefly prompts/models), and the commands' key settings.

## Rules

- `-n` refuses to overwrite existing files; write every step to a new file name. Some ffmpeg versions still exit with status 0 when they skip an existing output, so treat `already exists` in the output as a skipped step.
- Output H.264 + AAC, `yuv420p`, `+faststart` (plays everywhere and on social platforms).
- Keep the source resolution class; for higher resolution, upscale the clip in Firefly (Clip Video Editor → **Upscale**) on request rather than scaling up locally.
- The locally assembled file is **not** in Firefly Generation history and does not carry the source assets' Content Credentials metadata. Tell the user; if they want the result editable or stored in Firefly, use the Timeline instead.
- If a recipe errors twice or the edit outgrows these recipes, stop and switch to the Firefly Timeline rather than improvising complex filter graphs.
