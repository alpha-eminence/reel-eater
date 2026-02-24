import type { FastifyInstance } from 'fastify';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config.js';
import { queries, type JobRow } from '../db/index.js';
import { videoQueue } from '../queue/index.js';
import { AnalyzeRequestSchema, detectPlatform } from './validators.js';

function hashUrl(url: string): string {
  return crypto.createHash('sha256').update(url).digest('hex');
}

const STATUS_STEPS: Record<string, { step: string; percent: number }> = {
  queued: { step: 'Waiting in queue', percent: 0 },
  downloading: { step: 'Downloading video', percent: 10 },
  extracting: { step: 'Extracting audio & frames', percent: 25 },
  transcribing: { step: 'Transcribing speech', percent: 40 },
  analyzing: { step: 'Analyzing visual content', percent: 60 },
  synthesizing: { step: 'Generating content breakdown', percent: 80 },
  complete: { step: 'Complete', percent: 100 },
  failed: { step: 'Failed', percent: 0 },
};

export async function apiRoutes(app: FastifyInstance) {
  // POST /api/analyze - Submit a URL for analysis
  app.post('/api/analyze', async (request, reply) => {
    const parseResult = AnalyzeRequestSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: parseResult.error.format(),
      });
    }

    const { url } = parseResult.data;
    const urlHash = hashUrl(url);

    // Check cache - return existing result if available
    const cached = queries.getJobByUrlHash.get(urlHash) as JobRow | undefined;
    if (cached) {
      return {
        jobId: cached.id,
        status: cached.status,
        cached: true,
      };
    }

    const platform = detectPlatform(url);
    const jobId = uuidv4();

    // Create job record
    queries.createJob.run(jobId, url, urlHash, platform);

    // Enqueue for processing
    await videoQueue.add('process', { jobId, url }, { jobId });

    return { jobId, status: 'queued' };
  });

  // GET /api/jobs/:id - Get job status
  app.get('/api/jobs/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = queries.getJob.get(id) as JobRow | undefined;

    if (!job) {
      return reply.status(404).send({ error: 'Job not found' });
    }

    const progress = STATUS_STEPS[job.status] || { step: job.status, percent: 0 };

    const response: Record<string, unknown> = {
      id: job.id,
      url: job.url,
      platform: job.platform,
      status: job.status,
      progress,
      createdAt: job.created_at,
      updatedAt: job.updated_at,
    };

    if (job.status === 'failed') {
      response.error = job.error;
    }

    if (job.status === 'complete') {
      response.result = {
        videoMetadata: job.video_metadata ? JSON.parse(job.video_metadata) : null,
        transcript: job.transcript ? JSON.parse(job.transcript) : null,
        framesAnalysis: job.frames_analysis ? JSON.parse(job.frames_analysis) : null,
        synthesis: job.synthesis ? JSON.parse(job.synthesis) : null,
      };
    }

    return response;
  });

  // GET /api/jobs/:id/frames - Get frame analysis details
  app.get('/api/jobs/:id/frames', async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = queries.getJob.get(id) as JobRow | undefined;

    if (!job) {
      return reply.status(404).send({ error: 'Job not found' });
    }

    const framesAnalysis = job.frames_analysis
      ? JSON.parse(job.frames_analysis)
      : null;

    // List available frame image files
    const framesDir = path.join(config.tempDir, id, 'frames');
    let frameFiles: string[] = [];
    if (fs.existsSync(framesDir)) {
      frameFiles = fs.readdirSync(framesDir)
        .filter((f) => f.startsWith('frame_') && f.endsWith('.jpg'))
        .sort();
    }

    const frames = frameFiles.map((file, index) => ({
      index,
      filename: file,
      imageUrl: `/api/jobs/${id}/frames/${index}`,
      analysis: framesAnalysis?.frames?.[index] || null,
    }));

    return { frames };
  });

  // GET /api/jobs/:id/frames/:index - Serve a frame image
  app.get('/api/jobs/:id/frames/:index', async (request, reply) => {
    const { id, index } = request.params as { id: string; index: string };
    const frameIndex = parseInt(index, 10);

    const framesDir = path.join(config.tempDir, id, 'frames');
    const framePath = path.join(
      framesDir,
      `frame_${String(frameIndex + 1).padStart(3, '0')}.jpg`
    );

    if (!fs.existsSync(framePath)) {
      return reply.status(404).send({ error: 'Frame not found' });
    }

    return reply.type('image/jpeg').send(fs.readFileSync(framePath));
  });
}
