import path from 'node:path';
import fs from 'node:fs';
import { runCommand } from '../utils/subprocess.js';

export interface AudioExtractionResult {
  audioPath: string;
  hasAudio: boolean;
}

export async function extractAudio(
  videoPath: string,
  jobId: string
): Promise<AudioExtractionResult> {
  const jobDir = path.dirname(videoPath);
  const audioPath = path.join(jobDir, 'audio.wav');

  // Check if video has an audio stream
  const probeResult = await runCommand('ffprobe', [
    '-v', 'error',
    '-select_streams', 'a',
    '-show_entries', 'stream=codec_type',
    '-of', 'csv=p=0',
    videoPath,
  ], { timeout: 30000 });

  if (!probeResult.stdout.trim()) {
    return { audioPath: '', hasAudio: false };
  }

  // Extract audio as 16kHz mono WAV (optimal for Whisper)
  const result = await runCommand('ffmpeg', [
    '-i', videoPath,
    '-vn',
    '-acodec', 'pcm_s16le',
    '-ar', '16000',
    '-ac', '1',
    '-y',
    audioPath,
  ], { timeout: 60000 });

  if (result.exitCode !== 0) {
    throw new Error(`ffmpeg audio extraction failed: ${result.stderr.slice(0, 500)}`);
  }

  if (!fs.existsSync(audioPath)) {
    return { audioPath: '', hasAudio: false };
  }

  return { audioPath, hasAudio: true };
}
