import { describe, it, expect } from 'vitest';
import { detectPlatform, AnalyzeRequestSchema } from '../api/validators.js';

describe('detectPlatform', () => {
  it('should detect Instagram Reels', () => {
    expect(detectPlatform('https://www.instagram.com/reel/ABC123/')).toBe('instagram');
    expect(detectPlatform('https://instagram.com/reel/ABC123')).toBe('instagram');
  });

  it('should detect Instagram posts', () => {
    expect(detectPlatform('https://www.instagram.com/p/ABC123/')).toBe('instagram');
  });

  it('should detect Instagram short URLs', () => {
    expect(detectPlatform('https://instagr.am/something')).toBe('instagram');
  });

  it('should detect TikTok videos', () => {
    expect(detectPlatform('https://www.tiktok.com/@user/video/1234567890')).toBe('tiktok');
    expect(detectPlatform('https://tiktok.com/@creator/video/12345')).toBe('tiktok');
  });

  it('should detect TikTok short URLs', () => {
    expect(detectPlatform('https://vm.tiktok.com/ABC123/')).toBe('tiktok');
    expect(detectPlatform('https://www.tiktok.com/t/ZT8abc/')).toBe('tiktok');
  });

  it('should detect YouTube Shorts', () => {
    expect(detectPlatform('https://www.youtube.com/shorts/abcdefg')).toBe('youtube');
    expect(detectPlatform('https://youtube.com/shorts/abcdefg')).toBe('youtube');
  });

  it('should detect YouTube regular videos', () => {
    expect(detectPlatform('https://www.youtube.com/watch?v=abcdefg')).toBe('youtube');
    expect(detectPlatform('https://youtu.be/abcdefg')).toBe('youtube');
  });

  it('should detect YouTube embeds', () => {
    expect(detectPlatform('https://www.youtube.com/embed/abcdefg')).toBe('youtube');
  });

  it('should detect X/Twitter videos', () => {
    expect(detectPlatform('https://x.com/user/status/12345')).toBe('x');
    expect(detectPlatform('https://twitter.com/user/status/12345')).toBe('x');
  });

  it('should detect Facebook videos', () => {
    expect(detectPlatform('https://www.facebook.com/user/videos/12345')).toBe('facebook');
    expect(detectPlatform('https://www.facebook.com/reel/12345')).toBe('facebook');
    expect(detectPlatform('https://fb.watch/abc123')).toBe('facebook');
  });

  it('should return null for unsupported URLs', () => {
    expect(detectPlatform('https://www.google.com')).toBeNull();
    expect(detectPlatform('https://reddit.com/r/videos/abc')).toBeNull();
    expect(detectPlatform('https://example.com')).toBeNull();
  });

  it('should handle case-insensitive URLs', () => {
    expect(detectPlatform('https://WWW.INSTAGRAM.COM/reel/ABC/')).toBe('instagram');
    expect(detectPlatform('https://YOUTUBE.COM/watch?v=abc')).toBe('youtube');
  });
});

describe('AnalyzeRequestSchema', () => {
  it('should accept valid URLs', () => {
    const result = AnalyzeRequestSchema.safeParse({
      url: 'https://www.instagram.com/reel/ABC123/',
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid URLs', () => {
    const result = AnalyzeRequestSchema.safeParse({
      url: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('should reject empty URLs', () => {
    const result = AnalyzeRequestSchema.safeParse({
      url: '',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing URL field', () => {
    const result = AnalyzeRequestSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('should reject non-string URLs', () => {
    const result = AnalyzeRequestSchema.safeParse({
      url: 123,
    });
    expect(result.success).toBe(false);
  });
});
