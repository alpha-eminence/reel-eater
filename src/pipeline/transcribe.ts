import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';
import { runCommand } from '../utils/subprocess.js';

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  text: string;
  segments: TranscriptSegment[];
  language?: string;
}

async function transcribeWithApi(audioPath: string): Promise<TranscriptionResult> {
  // Dynamic import to avoid issues when openai isn't configured
  const { default: OpenAI } = await import('openai');
  const openai = new OpenAI({ apiKey: config.openaiApiKey });

  const audioFile = fs.createReadStream(audioPath);

  const response = await openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: audioFile,
    response_format: 'verbose_json',
    timestamp_granularities: ['segment'],
  });

  const result = response as unknown as {
    text: string;
    segments?: Array<{ start: number; end: number; text: string }>;
    language?: string;
  };

  return {
    text: result.text || '',
    segments: (result.segments || []).map((s) => ({
      start: s.start,
      end: s.end,
      text: s.text.trim(),
    })),
    language: result.language,
  };
}

async function transcribeLocally(audioPath: string): Promise<TranscriptionResult> {
  const jobDir = path.dirname(audioPath);

  const result = await runCommand('whisper', [
    audioPath,
    '--model', config.whisperModel,
    '--output_format', 'json',
    '--output_dir', jobDir,
  ], { timeout: 300000 });

  if (result.exitCode !== 0) {
    throw new Error(`Local Whisper failed: ${result.stderr.slice(0, 500)}`);
  }

  // Whisper outputs audio.json next to the audio file
  const jsonPath = audioPath.replace(/\.\w+$/, '.json');
  if (!fs.existsSync(jsonPath)) {
    throw new Error('Whisper output JSON not found');
  }

  const output = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));

  return {
    text: output.text || '',
    segments: (output.segments || []).map((s: { start: number; end: number; text: string }) => ({
      start: s.start,
      end: s.end,
      text: s.text.trim(),
    })),
  };
}

export async function transcribeAudio(
  audioPath: string
): Promise<TranscriptionResult> {
  if (config.whisperMode === 'local') {
    return transcribeLocally(audioPath);
  }
  return transcribeWithApi(audioPath);
}
