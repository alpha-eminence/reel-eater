import { z } from 'zod';

const SUPPORTED_PLATFORMS = ['instagram', 'tiktok', 'youtube', 'x', 'facebook'] as const;
export type Platform = (typeof SUPPORTED_PLATFORMS)[number];

const PLATFORM_PATTERNS: Record<Platform, RegExp[]> = {
  instagram: [
    /instagram\.com\/reel\//i,
    /instagram\.com\/p\//i,
    /instagr\.am\//i,
  ],
  tiktok: [
    /tiktok\.com\/@[^/]+\/video\//i,
    /tiktok\.com\/t\//i,
    /vm\.tiktok\.com\//i,
  ],
  youtube: [
    /youtube\.com\/shorts\//i,
    /youtube\.com\/watch/i,
    /youtu\.be\//i,
    /youtube\.com\/embed\//i,
  ],
  x: [
    /x\.com\/[^/]+\/status\//i,
    /twitter\.com\/[^/]+\/status\//i,
  ],
  facebook: [
    /facebook\.com\/.*\/videos\//i,
    /facebook\.com\/reel\//i,
    /fb\.watch\//i,
  ],
};

export function detectPlatform(url: string): Platform | null {
  for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(url)) {
        return platform as Platform;
      }
    }
  }
  return null;
}

export const AnalyzeRequestSchema = z.object({
  url: z.string().url('Must be a valid URL'),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
