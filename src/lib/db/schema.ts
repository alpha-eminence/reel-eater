import { pgTable, uuid, varchar, text, timestamp, jsonb, integer, boolean } from 'drizzle-orm/pg-core'

export const videos = pgTable('videos', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  // Source info
  sourceUrl: varchar('source_url', { length: 2048 }).notNull(),
  sourcePlatform: varchar('source_platform', { length: 50 }).notNull(),
  sourceId: varchar('source_id', { length: 255 }),
  
  // Download info
  localPath: varchar('local_path', { length: 1024 }),
  downloadStatus: varchar('download_status', { length: 50 }).default('pending'),
  downloadError: text('download_error'),
  
  // Processing
  processingStatus: varchar('processing_status', { length: 50 }).default('pending'),
  processingError: text('processing_error'),
  
  // Content
  transcription: text('transcription'),
  summary: text('summary'),
  tags: jsonb('tags').default([]),
  metadata: jsonb('metadata').default({}),
  
  // Timestamps
  downloadedAt: timestamp('downloaded_at'),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type Video = typeof videos.$inferSelect
export type NewVideo = typeof videos.$inferInsert
