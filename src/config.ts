import 'dotenv/config';
import path from 'node:path';

export const config = {
  // API Keys
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',

  // Whisper
  whisperMode: (process.env.WHISPER_MODE || 'api') as 'api' | 'local',
  whisperModel: process.env.WHISPER_MODEL || 'base',

  // Claude
  claudeModel: process.env.CLAUDE_MODEL || 'claude-sonnet-4-20250514',
  claudeMaxFramesPerBatch: Number(process.env.CLAUDE_MAX_FRAMES_PER_BATCH) || 10,
  claudeMaxTotalFrames: Number(process.env.CLAUDE_MAX_TOTAL_FRAMES) || 30,

  // Server
  port: Number(process.env.PORT) || 3000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // Storage
  tempDir: process.env.TEMP_DIR || '/tmp/video-analyzer-jobs',
  maxJobAgeHours: Number(process.env.MAX_JOB_AGE_HOURS) || 24,
  maxVideoDurationSeconds: Number(process.env.MAX_VIDEO_DURATION_SECONDS) || 600,

  // Database
  dbPath: process.env.DB_PATH || path.join(process.cwd(), 'data', 'reel-eater.db'),
} as const;
