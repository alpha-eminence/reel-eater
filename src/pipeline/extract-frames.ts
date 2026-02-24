import path from 'node:path';
import fs from 'node:fs';
import { config } from '../config.js';
import { runCommand } from '../utils/subprocess.js';

export interface FrameExtractionResult {
  framesDir: string;
  frameCount: number;
  framePaths: string[];
  timestamps: string[];
  interval: number;
}

function getFrameInterval(durationSeconds: number): number {
  if (durationSeconds < 15) return 1;
  if (durationSeconds <= 60) return 2;
  if (durationSeconds <= 180) return 3;
  return 5;
}

export async function extractFrames(
  videoPath: string,
  durationSeconds: number
): Promise<FrameExtractionResult> {
  const jobDir = path.dirname(videoPath);
  const framesDir = path.join(jobDir, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });

  const interval = getFrameInterval(durationSeconds);
  const maxFrames = config.claudeMaxTotalFrames;

  // Extract frames at interval, resized to max 1024px, capped at maxFrames
  const result = await runCommand('ffmpeg', [
    '-i', videoPath,
    '-vf', `fps=1/${interval},scale='min(1024,iw)':'min(1024,ih)':force_original_aspect_ratio=decrease`,
    '-q:v', '2',
    '-frames:v', String(maxFrames),
    '-y',
    path.join(framesDir, 'frame_%03d.jpg'),
  ], { timeout: 120000 });

  if (result.exitCode !== 0) {
    throw new Error(`ffmpeg frame extraction failed: ${result.stderr.slice(0, 500)}`);
  }

  // Also extract thumbnail
  await runCommand('ffmpeg', [
    '-i', videoPath,
    '-vf', 'select=eq(n\\,0)',
    '-q:v', '1',
    '-frames:v', '1',
    '-y',
    path.join(jobDir, 'thumbnail.jpg'),
  ], { timeout: 30000 });

  // Enumerate extracted frames
  const frameFiles = fs.readdirSync(framesDir)
    .filter((f) => f.startsWith('frame_') && f.endsWith('.jpg'))
    .sort();

  const framePaths = frameFiles.map((f) => path.join(framesDir, f));
  const timestamps = frameFiles.map((_, i) => `${i * interval}s`);

  return {
    framesDir,
    frameCount: framePaths.length,
    framePaths,
    timestamps,
    interval,
  };
}
