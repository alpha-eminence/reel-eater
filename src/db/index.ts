import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

const dbDir = path.dirname(config.dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(config.dbPath);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
const schemaPath = path.join(import.meta.dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);

export interface JobRow {
  id: string;
  url: string;
  url_hash: string;
  platform: string | null;
  status: string;
  error: string | null;
  video_metadata: string | null;
  transcript: string | null;
  frames_analysis: string | null;
  synthesis: string | null;
  created_at: string;
  updated_at: string;
}

export const queries = {
  createJob: db.prepare<[string, string, string, string | null]>(
    `INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)`
  ),

  getJob: db.prepare<[string]>(
    `SELECT * FROM jobs WHERE id = ?`
  ),

  getJobByUrlHash: db.prepare<[string]>(
    `SELECT * FROM jobs WHERE url_hash = ? AND status = 'complete' ORDER BY created_at DESC LIMIT 1`
  ),

  updateJobStatus: db.prepare<[string, string]>(
    `UPDATE jobs SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  updateJobError: db.prepare<[string, string]>(
    `UPDATE jobs SET status = 'failed', error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  updateJobVideoMetadata: db.prepare<[string, string]>(
    `UPDATE jobs SET video_metadata = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  updateJobTranscript: db.prepare<[string, string]>(
    `UPDATE jobs SET transcript = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  updateJobFramesAnalysis: db.prepare<[string, string]>(
    `UPDATE jobs SET frames_analysis = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  updateJobSynthesis: db.prepare<[string, string]>(
    `UPDATE jobs SET synthesis = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ),

  deleteOldJobs: db.prepare<[number]>(
    `DELETE FROM jobs WHERE created_at < datetime('now', '-' || ? || ' hours')`
  ),
};

export { db };
