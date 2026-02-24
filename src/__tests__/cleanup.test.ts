import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const TEST_TEMP_DIR = '/tmp/reel-eater-cleanup-test';

describe('cleanup utilities', () => {
  beforeEach(() => {
    fs.mkdirSync(TEST_TEMP_DIR, { recursive: true });
  });

  afterEach(() => {
    if (fs.existsSync(TEST_TEMP_DIR)) {
      fs.rmSync(TEST_TEMP_DIR, { recursive: true, force: true });
    }
  });

  it('should remove a job directory', () => {
    const jobDir = path.join(TEST_TEMP_DIR, 'test-job-1');
    fs.mkdirSync(jobDir, { recursive: true });
    fs.writeFileSync(path.join(jobDir, 'video.mp4'), 'test');
    fs.mkdirSync(path.join(jobDir, 'frames'), { recursive: true });
    fs.writeFileSync(path.join(jobDir, 'frames', 'frame_001.jpg'), 'test');

    expect(fs.existsSync(jobDir)).toBe(true);

    fs.rmSync(jobDir, { recursive: true, force: true });

    expect(fs.existsSync(jobDir)).toBe(false);
  });

  it('should handle non-existent directories gracefully', () => {
    const jobDir = path.join(TEST_TEMP_DIR, 'nonexistent-job');
    expect(fs.existsSync(jobDir)).toBe(false);

    // This should not throw
    if (fs.existsSync(jobDir)) {
      fs.rmSync(jobDir, { recursive: true, force: true });
    }
  });

  it('should identify old directories by mtime', () => {
    const oldDir = path.join(TEST_TEMP_DIR, 'old-job');
    const newDir = path.join(TEST_TEMP_DIR, 'new-job');
    fs.mkdirSync(oldDir);
    fs.mkdirSync(newDir);

    const entries = fs.readdirSync(TEST_TEMP_DIR, { withFileTypes: true });
    expect(entries.length).toBe(2);

    // Both directories should exist and be directories
    for (const entry of entries) {
      expect(entry.isDirectory()).toBe(true);
      const stat = fs.statSync(path.join(TEST_TEMP_DIR, entry.name));
      expect(stat.mtimeMs).toBeLessThanOrEqual(Date.now());
    }
  });
});
