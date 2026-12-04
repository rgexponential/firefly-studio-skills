#!/usr/bin/env node
// Runs every ```bash block in skills/firefly-video-editor/FFMPEG.md, in order,
// against synthetic inputs, then checks each output with ffprobe. Fails when a
// recipe errors, an output is off-spec, or FFMPEG.md and expectations drift apart.
// Usage: node ffmpeg/run.mjs [--keep]   (requires bash, ffmpeg, ffprobe on PATH)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPECTED_OUTPUTS } from './expectations.mjs';

const REPO_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DOC = join(REPO_DIR, 'skills', 'firefly-video-editor', 'FFMPEG.md');
const keep = process.argv.includes('--keep');

const FIXTURES = {
  // 1080p 30 fps with audio: exercises downscaling.
  'clip_1.mp4':
    '-f lavfi -i testsrc2=size=1920x1080:rate=30:duration=4 -f lavfi -i sine=frequency=330:sample_rate=44100:duration=4 -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest',
  // 720p 24 fps without audio: exercises fps conversion and the silent-track recipe.
  'clip_2.mp4': '-f lavfi -i testsrc=size=1280x720:rate=24:duration=8 -c:v libx264 -pix_fmt yuv420p',
  // Square still: exercises padding.
  'image_1.png': '-f lavfi -i color=c=steelblue:size=1024x1024 -frames:v 1',
  'image.png': '-f lavfi -i testsrc2=size=1280x720 -frames:v 1',
  // Mono 24 kHz voice: exercises resampling and upmixing.
  'voice.wav': '-f lavfi -i sine=frequency=220:sample_rate=24000:duration=3 -ac 1',
  'music.wav': '-f lavfi -i sine=frequency=523:sample_rate=44100:duration=20 -ac 2',
};

const failures = [];
const fail = (msg) => failures.push(msg);

function run(cmd, args, opts = {}) {
  return spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts });
}

function requireTool(name) {
  const r = run(name, ['-hide_banner', '-version']);
  if (r.error || r.status !== 0) {
    console.error(`${name} is required (install ffmpeg; see skills/firefly-video-editor/FFMPEG.md).`);
    process.exit(2);
  }
}

function extractBashBlocks(markdown) {
  return [...markdown.matchAll(/^[ \t]*```bash\r?\n([\s\S]*?)^[ \t]*```/gm)].map((m) =>
    m[1]
      .split(/\r?\n/)
      .map((line) => line.replace(/^ {3}/, ''))
      .join('\n')
      .trim(),
  );
}

function probe(file) {
  const r = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,pix_fmt,sample_rate,channels,duration', '-of', 'json', file]);
  if (r.status !== 0) return null;
  return JSON.parse(r.stdout);
}

function checkOutput(dir, name, spec) {
  const file = join(dir, name);
  if (spec.text) {
    const lines = readFileSync(file, 'utf8').trim().split(/\r?\n/);
    if (JSON.stringify(lines) !== JSON.stringify(spec.text)) fail(`${name}: expected lines ${JSON.stringify(spec.text)}, got ${JSON.stringify(lines)}`);
    return;
  }
  const info = probe(file);
  if (!info) return fail(`${name}: ffprobe could not read the file`);
  const video = info.streams.find((s) => s.codec_type === 'video');
  const audio = info.streams.find((s) => s.codec_type === 'audio');

  if (spec.image) {
    if (video?.width !== spec.image.width || video?.height !== spec.image.height) fail(`${name}: expected ${spec.image.width}x${spec.image.height}, got ${video?.width}x${video?.height}`);
    return;
  }

  const v = spec.video;
  if (!video) fail(`${name}: no video stream`);
  else {
    if (video.codec_name !== v.codec) fail(`${name}: video codec ${video.codec_name} != ${v.codec}`);
    if (video.width !== v.width || video.height !== v.height) fail(`${name}: size ${video.width}x${video.height} != ${v.width}x${v.height}`);
    if (video.pix_fmt !== v.pixFmt) fail(`${name}: pix_fmt ${video.pix_fmt} != ${v.pixFmt}`);
  }
  const a = spec.audio;
  if (!audio) fail(`${name}: no audio stream`);
  else {
    if (audio.codec_name !== a.codec) fail(`${name}: audio codec ${audio.codec_name} != ${a.codec}`);
    if (a.sampleRate && Number(audio.sample_rate) !== a.sampleRate) fail(`${name}: sample rate ${audio.sample_rate} != ${a.sampleRate}`);
    if (a.channels && audio.channels !== a.channels) fail(`${name}: channels ${audio.channels} != ${a.channels}`);
  }
  // Check stream durations, not just the container: a long audio track can hide a short video.
  const [min, max] = spec.duration;
  const videoDuration = Number(video?.duration ?? info.format?.duration);
  const audioDuration = Number(audio?.duration ?? info.format?.duration);
  if (!(videoDuration >= min && videoDuration <= max)) fail(`${name}: video duration ${videoDuration.toFixed(2)}s outside [${min}, ${max}]`);
  if (Math.abs(audioDuration - videoDuration) > 0.35) fail(`${name}: audio ${audioDuration.toFixed(2)}s and video ${videoDuration.toFixed(2)}s lengths differ`);

  const decode = run('ffmpeg', ['-v', 'error', '-i', file, '-f', 'null', '-']);
  if (decode.status !== 0 || decode.stderr.trim()) fail(`${name}: decode errors: ${decode.stderr.trim().slice(0, 300)}`);

  // +faststart puts the moov atom before mdat so players can start before the whole file downloads.
  const bytes = readFileSync(file);
  const moov = bytes.indexOf('moov');
  const mdat = bytes.indexOf('mdat');
  if (moov < 0 || mdat < 0 || moov > mdat) fail(`${name}: not faststart (moov after mdat)`);
}

function main() {
  requireTool('ffmpeg');
  requireTool('ffprobe');
  const bash = run('bash', ['-c', 'true']);
  if (bash.error) {
    console.error('bash is required to run the FFMPEG.md recipes (use Git Bash or WSL on Windows).');
    process.exit(2);
  }

  const dir = mkdtempSync(join(tmpdir(), 'firefly-ffmpeg-eval-'));
  try {
    for (const [name, args] of Object.entries(FIXTURES)) {
      const r = run('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args.split(' '), join(dir, name)]);
      if (r.status !== 0) throw new Error(`fixture ${name} failed: ${r.stderr}`);
    }
    const fixtureNames = new Set(Object.keys(FIXTURES));

    const blocks = extractBashBlocks(readFileSync(DOC, 'utf8'));
    if (blocks.length === 0) throw new Error(`no bash blocks found in ${DOC}`);
    blocks.forEach((block, i) => {
      const r = run('bash', ['-eo', 'pipefail', '-c', block], { cwd: dir });
      const label = `block ${i + 1}: ${block.split('\n')[0].slice(0, 90)}`;
      if (r.status !== 0) fail(`${label}\n    exit ${r.status}: ${r.stderr.trim().split('\n').slice(-3).join(' | ')}`);
      else console.log(`ok   ${label}`);
    });

    const produced = readdirSync(dir).filter((f) => !fixtureNames.has(f) && statSync(join(dir, f)).isFile());
    for (const name of produced) {
      if (!EXPECTED_OUTPUTS[name]) fail(`${name}: produced by FFMPEG.md but has no entry in ffmpeg/expectations.mjs`);
    }
    for (const [name, spec] of Object.entries(EXPECTED_OUTPUTS)) {
      if (!produced.includes(name)) fail(`${name}: expected but FFMPEG.md did not produce it`);
      else checkOutput(dir, name, spec);
    }

    // The docs promise `-n` never overwrites. Some ffmpeg versions still exit 0, so check the file and the message.
    const before = statSync(join(dir, 'joined.mp4')).mtimeMs;
    const rerun = run('bash', ['-c', blocks.find((b) => b.includes('joined.mp4') && b.includes('concat'))], { cwd: dir });
    if (statSync(join(dir, 'joined.mp4')).mtimeMs !== before) fail('-n did not prevent overwriting joined.mp4');
    if (!/already exists/i.test(rerun.stderr)) fail('-n re-run did not report that joined.mp4 already exists');

    console.log(`\nChecked ${blocks.length} bash blocks and ${Object.keys(EXPECTED_OUTPUTS).length} outputs.`);
  } finally {
    if (keep) console.log(`Kept working folder: ${dir}`);
    else rmSync(dir, { recursive: true, force: true });
  }

  if (failures.length) {
    console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('All ffmpeg recipe evals passed.');
}

main();
