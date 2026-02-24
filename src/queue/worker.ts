import { Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';
import { config } from '../config.js';
import { queries } from '../db/index.js';
import { downloadVideo } from '../pipeline/download.js';
import { extractAudio } from '../pipeline/extract-audio.js';
import { extractFrames } from '../pipeline/extract-frames.js';
import { transcribeAudio } from '../pipeline/transcribe.js';
import { analyzeFrames } from '../pipeline/analyze-frames.js';
import { synthesize } from '../pipeline/synthesize.js';

interface JobData {
  jobId: string;
  url: string;
}

async function processVideo(job: Job<JobData>): Promise<void> {
  const { jobId, url } = job.data;

  try {
    // Step 1: Download video
    queries.updateJobStatus.run('downloading', jobId);
    const { videoPath, metadata } = await downloadVideo(url, jobId);
    queries.updateJobVideoMetadata.run(JSON.stringify(metadata), jobId);

    // Step 2: Extract audio
    queries.updateJobStatus.run('extracting', jobId);
    const { audioPath, hasAudio } = await extractAudio(videoPath, jobId);

    // Step 3: Extract frames
    const duration = metadata.duration || 30;
    const frameResult = await extractFrames(videoPath, duration);

    if (frameResult.frameCount === 0) {
      throw new Error('No frames could be extracted from the video');
    }

    // Step 4: Transcribe audio (if audio exists)
    let transcript = null;
    if (hasAudio) {
      queries.updateJobStatus.run('transcribing', jobId);
      transcript = await transcribeAudio(audioPath);
      queries.updateJobTranscript.run(JSON.stringify(transcript), jobId);
    }

    // Step 5: Analyze frames with Claude Vision
    queries.updateJobStatus.run('analyzing', jobId);
    const framesAnalysis = await analyzeFrames(
      frameResult.framePaths,
      frameResult.timestamps
    );
    queries.updateJobFramesAnalysis.run(JSON.stringify(framesAnalysis), jobId);

    // Step 6: Synthesize everything
    queries.updateJobStatus.run('synthesizing', jobId);
    const synthesisResult = await synthesize(metadata, transcript, framesAnalysis);
    queries.updateJobSynthesis.run(JSON.stringify(synthesisResult), jobId);

    // Step 7: Mark complete
    queries.updateJobStatus.run('complete', jobId);

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    queries.updateJobError.run(message, jobId);
    throw error;
  }
}

// Create worker
const connection = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

const worker = new Worker('video-analysis', processVideo, {
  connection,
  concurrency: 2,
});

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

console.log('Video analysis worker started');
