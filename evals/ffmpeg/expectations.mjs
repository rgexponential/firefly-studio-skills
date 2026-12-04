// Expected properties of every file the FFMPEG.md recipes produce from the
// synthetic fixtures in run.mjs. Fixture durations are chosen so the literal
// offsets in FFMPEG.md are correct: clip_1 = 4 s (xfade offset 3.5),
// clip_1 + clip_2 + image_1 = 4 + 8 + 3 = 15 s (music fade at 13, video fade at 14.5).

const H264_720P = { codec: 'h264', width: 1280, height: 720, pixFmt: 'yuv420p' };
const AAC = { codec: 'aac' };

export const EXPECTED_OUTPUTS = {
  'norm_1.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000, channels: 2 }, duration: [3.9, 4.2] },
  'norm_2.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000, channels: 2 }, duration: [7.9, 8.2] },
  'norm_3.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000, channels: 2 }, duration: [2.9, 3.2] },
  'list.txt': { text: ["file 'norm_1.mp4'", "file 'norm_2.mp4'", "file 'norm_3.mp4'"] },
  'joined.mp4': { video: H264_720P, audio: AAC, duration: [14.8, 15.3] },
  'xfade.mp4': { video: H264_720P, audio: AAC, duration: [11.3, 11.7] },
  'still.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000, channels: 2 }, duration: [2.9, 3.3] },
  'replaced.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000 }, duration: [14.8, 15.3] },
  'bed.mp4': { video: H264_720P, audio: AAC, duration: [14.8, 15.3] },
  'ducked.mp4': { video: H264_720P, audio: AAC, duration: [14.8, 15.3] },
  'trimmed.mp4': { video: H264_720P, audio: AAC, duration: [3.9, 4.2] },
  'final.mp4': { video: H264_720P, audio: { ...AAC, sampleRate: 48000 }, duration: [14.8, 15.3] },
  'check_1s.png': { image: { width: 1280, height: 720 } },
};
