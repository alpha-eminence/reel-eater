import type { FastifyInstance } from 'fastify'
import { z } from 'zod'

const IngestRequestSchema = z.object({
  url: z.string().url(),
  source: z.enum(['instagram', 'tiktok', 'youtube', 'x', 'other']).optional(),
  metadata: z.record(z.unknown()).optional(),
})

export async function ingestRoutes(app: FastifyInstance) {
  // Submit a URL for processing
  app.post('/', async (request, reply) => {
    const result = IngestRequestSchema.safeParse(request.body)
    
    if (!result.success) {
      return reply.status(400).send({
        error: 'Invalid request',
        details: result.error.format(),
      })
    }

    const { url, source, metadata } = result.data

    // TODO: Queue job for processing
    // const job = await videoQueue.add('process', { url, source, metadata })

    return {
      success: true,
      jobId: 'placeholder-id',
      message: 'Video queued for processing',
    }
  })
}
