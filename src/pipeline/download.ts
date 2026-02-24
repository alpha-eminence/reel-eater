import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';
import { runCommand } from '../utils/subprocess.js';

export interface VideoMetadata {
  title?: string;
  description?: string;
  uploader?: string;
  duration?: number;
  view_count?: number;
  like_count?: number;
  upload_date?: string;
  thumbnail?: string;
  original_url?: string;
  ext?: string;
}

export interface DownloadResult {
  videoPath: string;
  metadata: VideoMetadata;
}

export async function downloadVideo(
  url: string,
  jobId: string
): Promise<DownloadResult> {
  const jobDir = path.join(config.tempDir, jobId);
  fs.mkdirSync(jobDir, { recursive: true });

  const outputTemplate = path.join(jobDir, 'video.%(ext)s');

  // Download with yt-dlp
  const result = await runCommand('yt-dlp', [
    '-f', 'best[height<=1080]',
    '-o', outputTemplate,
    '--write-info-json',
    '--no-playlist',
    '--max-filesize', '500m',
    url,
  ], { timeout: 120000 });

  if (result.exitCode !== 0) {
    // Check for common error types
    const stderr = result.stderr.toLowerCase();
    if (stderr.includes('private') || stderr.includes('login required')) {
      throw new Error('Video is private or requires login');
    }
    if (stderr.includes('not found') || stderr.includes('does not exist') || stderr.includes('unavailable')) {
      throw new Error('Video not found or has been deleted');
    }
    if (stderr.includes('geo') || stderr.includes('country')) {
      throw new Error('Video is geo-restricted and not available in this region');
    }
    throw new Error(`yt-dlp failed: ${result.stderr.slice(0, 500)}`);
  }

  // Find the downloaded video file
  const files = fs.readdirSync(jobDir);
  const videoFile = files.find(
    (f) => f.startsWith('video.') && !f.endsWith('.json')
  );
  if (!videoFile) {
    throw new Error('Video file not found after download');
  }

  const videoPath = path.join(jobDir, videoFile);

  // Parse metadata from info json
  const infoFile = files.find((f) => f.endsWith('.info.json'));
  let metadata: VideoMetadata = {};
  if (infoFile) {
    try {
      const infoJson = JSON.parse(
        fs.readFileSync(path.join(jobDir, infoFile), 'utf-8')
      );
      metadata = {
        title: infoJson.title,
        description: infoJson.description,
        uploader: infoJson.uploader || infoJson.channel,
        duration: infoJson.duration,
        view_count: infoJson.view_count,
        like_count: infoJson.like_count,
        upload_date: infoJson.upload_date,
        thumbnail: infoJson.thumbnail,
        original_url: infoJson.original_url || infoJson.webpage_url,
        ext: infoJson.ext,
      };
    } catch {
      // metadata parsing failed, continue without it
    }
  }

  // Check duration limit
  if (
    metadata.duration &&
    metadata.duration > config.maxVideoDurationSeconds
  ) {
    throw new Error(
      `Video is too long (${metadata.duration}s). Maximum allowed is ${config.maxVideoDurationSeconds}s.`
    );
  }

  return { videoPath, metadata };
}
