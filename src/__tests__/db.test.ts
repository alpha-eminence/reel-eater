import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

const TEST_DB_PATH = '/tmp/reel-eater-test.db';

// We create an isolated DB for testing to avoid interfering with dev DB
function createTestDb() {
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }

  const db = new Database(TEST_DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const schemaPath = path.join(import.meta.dirname, '..', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);

  return db;
}

describe('Database schema and queries', () => {
  let db: ReturnType<typeof Database>;

  beforeAll(() => {
    db = createTestDb();
  });

  afterAll(() => {
    db.close();
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  it('should create the jobs table', () => {
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='jobs'")
      .all();
    expect(tables.length).toBe(1);
  });

  it('should insert a job', () => {
    const id = uuidv4();
    const url = 'https://www.instagram.com/reel/test123/';
    const urlHash = 'abc123hash';
    const platform = 'instagram';

    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, url, urlHash, platform
    );

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    expect(job).toBeDefined();
    expect(job.id).toBe(id);
    expect(job.url).toBe(url);
    expect(job.url_hash).toBe(urlHash);
    expect(job.platform).toBe(platform);
    expect(job.status).toBe('queued');
  });

  it('should update job status', () => {
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, 'https://example.com/video', 'hash2', 'youtube'
    );

    db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run('downloading', id);

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    expect(job.status).toBe('downloading');
  });

  it('should store and retrieve video metadata as JSON string', () => {
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, 'https://example.com/video', 'hash3', 'tiktok'
    );

    const metadata = JSON.stringify({ title: 'Test Video', duration: 30 });
    db.prepare('UPDATE jobs SET video_metadata = ? WHERE id = ?').run(metadata, id);

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    const parsed = JSON.parse(job.video_metadata as string);
    expect(parsed.title).toBe('Test Video');
    expect(parsed.duration).toBe(30);
  });

  it('should store and retrieve transcript data', () => {
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, 'https://example.com/video', 'hash4', null
    );

    const transcript = JSON.stringify({
      text: 'Hello world',
      segments: [{ start: 0, end: 2, text: 'Hello world' }],
    });
    db.prepare('UPDATE jobs SET transcript = ? WHERE id = ?').run(transcript, id);

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    const parsed = JSON.parse(job.transcript as string);
    expect(parsed.text).toBe('Hello world');
    expect(parsed.segments).toHaveLength(1);
  });

  it('should update job to failed status with error', () => {
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, 'https://example.com/video', 'hash5', 'x'
    );

    db.prepare("UPDATE jobs SET status = 'failed', error = ? WHERE id = ?").run(
      'Video not found', id
    );

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    expect(job.status).toBe('failed');
    expect(job.error).toBe('Video not found');
  });

  it('should find cached job by url_hash', () => {
    const urlHash = 'cached-hash-test';
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform, status) VALUES (?, ?, ?, ?, ?)').run(
      id, 'https://example.com/cached', urlHash, 'youtube', 'complete'
    );

    const cached = db.prepare(
      "SELECT * FROM jobs WHERE url_hash = ? AND status = 'complete' ORDER BY created_at DESC LIMIT 1"
    ).get(urlHash) as Record<string, unknown>;

    expect(cached).toBeDefined();
    expect(cached.id).toBe(id);
  });

  it('should not return non-complete jobs as cached', () => {
    const urlHash = 'not-cached-hash-test';
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform, status) VALUES (?, ?, ?, ?, ?)').run(
      id, 'https://example.com/pending', urlHash, 'youtube', 'analyzing'
    );

    const cached = db.prepare(
      "SELECT * FROM jobs WHERE url_hash = ? AND status = 'complete' ORDER BY created_at DESC LIMIT 1"
    ).get(urlHash) as Record<string, unknown> | undefined;

    expect(cached).toBeUndefined();
  });

  it('should handle null platform', () => {
    const id = uuidv4();
    db.prepare('INSERT INTO jobs (id, url, url_hash, platform) VALUES (?, ?, ?, ?)').run(
      id, 'https://unknown-platform.com/video', 'hash-null', null
    );

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Record<string, unknown>;
    expect(job.platform).toBeNull();
  });
});
