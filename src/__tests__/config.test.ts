import { describe, it, expect } from 'vitest';
import { config } from '../config.js';

describe('config', () => {
  it('should have default values for all settings', () => {
    expect(config.port).toBeTypeOf('number');
    expect(config.port).toBeGreaterThan(0);

    expect(config.claudeModel).toBeTypeOf('string');
    expect(config.claudeModel).toContain('claude');

    expect(config.claudeMaxFramesPerBatch).toBeTypeOf('number');
    expect(config.claudeMaxFramesPerBatch).toBeGreaterThan(0);
    expect(config.claudeMaxFramesPerBatch).toBeLessThanOrEqual(20);

    expect(config.claudeMaxTotalFrames).toBeTypeOf('number');
    expect(config.claudeMaxTotalFrames).toBeGreaterThan(0);

    expect(config.tempDir).toBeTypeOf('string');
    expect(config.tempDir).not.toBe('');

    expect(config.maxJobAgeHours).toBeTypeOf('number');
    expect(config.maxJobAgeHours).toBeGreaterThan(0);

    expect(config.maxVideoDurationSeconds).toBeTypeOf('number');
    expect(config.maxVideoDurationSeconds).toBeGreaterThan(0);

    expect(config.whisperMode).toMatch(/^(api|local)$/);

    expect(config.redisUrl).toBeTypeOf('string');
    expect(config.redisUrl).toContain('redis');

    expect(config.dbPath).toBeTypeOf('string');
    expect(config.dbPath).toContain('reel-eater');
  });

  it('should have reasonable defaults', () => {
    expect(config.port).toBe(3000);
    expect(config.claudeMaxFramesPerBatch).toBe(10);
    expect(config.claudeMaxTotalFrames).toBe(30);
    expect(config.maxJobAgeHours).toBe(24);
    expect(config.maxVideoDurationSeconds).toBe(600);
    expect(config.whisperMode).toBe('api');
  });
});
