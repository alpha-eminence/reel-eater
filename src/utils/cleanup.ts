import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

export function cleanupJobDir(jobId: string): void {
  const jobDir = path.join(config.tempDir, jobId);
  if (fs.existsSync(jobDir)) {
    fs.rmSync(jobDir, { recursive: true, force: true });
  }
}

export function cleanupOldJobs(): void {
  const tempDir = config.tempDir;
  if (!fs.existsSync(tempDir)) return;

  const maxAgeMs = config.maxJobAgeHours * 60 * 60 * 1000;
  const now = Date.now();

  const entries = fs.readdirSync(tempDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dirPath = path.join(tempDir, entry.name);
    try {
      const stat = fs.statSync(dirPath);
      if (now - stat.mtimeMs > maxAgeMs) {
        fs.rmSync(dirPath, { recursive: true, force: true });
      }
    } catch {
      // ignore errors during cleanup
    }
  }
}
