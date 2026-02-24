import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Test frame extraction interval logic by replicating the internal function
function getFrameInterval(durationSeconds: number): number {
  if (durationSeconds < 15) return 1;
  if (durationSeconds <= 60) return 2;
  if (durationSeconds <= 180) return 3;
  return 5;
}

describe('Frame extraction interval logic', () => {
  it('should use 1s interval for videos under 15s', () => {
    expect(getFrameInterval(5)).toBe(1);
    expect(getFrameInterval(10)).toBe(1);
    expect(getFrameInterval(14)).toBe(1);
  });

  it('should use 2s interval for videos 15-60s', () => {
    expect(getFrameInterval(15)).toBe(2);
    expect(getFrameInterval(30)).toBe(2);
    expect(getFrameInterval(60)).toBe(2);
  });

  it('should use 3s interval for videos 61-180s', () => {
    expect(getFrameInterval(61)).toBe(3);
    expect(getFrameInterval(120)).toBe(3);
    expect(getFrameInterval(180)).toBe(3);
  });

  it('should use 5s interval for videos over 180s', () => {
    expect(getFrameInterval(181)).toBe(5);
    expect(getFrameInterval(300)).toBe(5);
    expect(getFrameInterval(600)).toBe(5);
  });

  it('should handle edge case of 0 duration', () => {
    expect(getFrameInterval(0)).toBe(1);
  });
});

describe('Download error classification', () => {
  // Replicating the error classification logic from download.ts
  function classifyDownloadError(stderr: string): string {
    const lowerStderr = stderr.toLowerCase();
    if (lowerStderr.includes('private') || lowerStderr.includes('login required')) {
      return 'Video is private or requires login';
    }
    if (lowerStderr.includes('not found') || lowerStderr.includes('does not exist') || lowerStderr.includes('unavailable')) {
      return 'Video not found or has been deleted';
    }
    if (lowerStderr.includes('geo') || lowerStderr.includes('country')) {
      return 'Video is geo-restricted and not available in this region';
    }
    return `yt-dlp failed: ${stderr.slice(0, 500)}`;
  }

  it('should classify private video errors', () => {
    expect(classifyDownloadError('ERROR: This video is private')).toContain('private');
    expect(classifyDownloadError('Login required to access')).toContain('login');
  });

  it('should classify not found errors', () => {
    expect(classifyDownloadError('Video not found')).toContain('not found');
    expect(classifyDownloadError('This content does not exist')).toContain('deleted');
    expect(classifyDownloadError('Content unavailable')).toContain('deleted');
  });

  it('should classify geo-restricted errors', () => {
    expect(classifyDownloadError('This video is not available in your country')).toContain('geo-restricted');
    expect(classifyDownloadError('Geo-restricted content')).toContain('geo-restricted');
  });

  it('should return generic error for unknown errors', () => {
    expect(classifyDownloadError('Some random error')).toContain('yt-dlp failed');
  });

  it('should truncate long error messages', () => {
    const longError = 'x'.repeat(1000);
    const result = classifyDownloadError(longError);
    expect(result.length).toBeLessThanOrEqual(520);
  });
});

describe('Video metadata parsing', () => {
  it('should extract relevant fields from yt-dlp info JSON', () => {
    const infoJson = {
      title: 'Test Video',
      description: 'A test video description',
      uploader: 'TestUser',
      channel: 'TestChannel',
      duration: 30.5,
      view_count: 15000,
      like_count: 500,
      upload_date: '20240115',
      thumbnail: 'https://example.com/thumb.jpg',
      original_url: 'https://instagram.com/reel/abc123/',
      webpage_url: 'https://instagram.com/reel/abc123/',
      ext: 'mp4',
    };

    // Replicate metadata extraction logic
    const metadata = {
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

    expect(metadata.title).toBe('Test Video');
    expect(metadata.uploader).toBe('TestUser');
    expect(metadata.duration).toBe(30.5);
    expect(metadata.view_count).toBe(15000);
  });

  it('should fall back to channel when uploader is missing', () => {
    const infoJson = {
      title: 'Test',
      channel: 'FallbackChannel',
    };

    const uploader = infoJson.uploader || infoJson.channel;
    expect(uploader).toBe('FallbackChannel');
  });

  it('should fall back to webpage_url when original_url is missing', () => {
    const infoJson = {
      webpage_url: 'https://example.com/fallback',
    };

    const url = infoJson.original_url || infoJson.webpage_url;
    expect(url).toBe('https://example.com/fallback');
  });
});

describe('URL hashing for cache', () => {
  it('should produce consistent hashes for the same URL', async () => {
    const crypto = await import('node:crypto');
    const hash1 = crypto.createHash('sha256').update('https://example.com/video1').digest('hex');
    const hash2 = crypto.createHash('sha256').update('https://example.com/video1').digest('hex');
    expect(hash1).toBe(hash2);
  });

  it('should produce different hashes for different URLs', async () => {
    const crypto = await import('node:crypto');
    const hash1 = crypto.createHash('sha256').update('https://example.com/video1').digest('hex');
    const hash2 = crypto.createHash('sha256').update('https://example.com/video2').digest('hex');
    expect(hash1).not.toBe(hash2);
  });

  it('should produce hex strings of expected length', async () => {
    const crypto = await import('node:crypto');
    const hash = crypto.createHash('sha256').update('test').digest('hex');
    expect(hash.length).toBe(64); // SHA-256 = 64 hex chars
    expect(hash).toMatch(/^[a-f0-9]+$/);
  });
});

describe('Batch chunking logic', () => {
  function chunkArray<T>(arr: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  }

  it('should chunk array into correct sizes', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const chunks = chunkArray(items, 3);
    expect(chunks).toEqual([[1, 2, 3], [4, 5, 6], [7, 8, 9], [10]]);
  });

  it('should handle arrays smaller than chunk size', () => {
    const items = [1, 2];
    const chunks = chunkArray(items, 10);
    expect(chunks).toEqual([[1, 2]]);
  });

  it('should handle exact multiples', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const chunks = chunkArray(items, 3);
    expect(chunks).toEqual([[1, 2, 3], [4, 5, 6]]);
  });

  it('should handle empty arrays', () => {
    const chunks = chunkArray([], 5);
    expect(chunks).toEqual([]);
  });

  it('should handle chunk size of 1', () => {
    const items = [1, 2, 3];
    const chunks = chunkArray(items, 1);
    expect(chunks).toEqual([[1], [2], [3]]);
  });
});
