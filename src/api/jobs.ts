import type { FastifyInstance } from 'fastify'

export async function jobRoutes(app: FastifyInstance) {
  // Get job status
  app.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string }

    // TODO: Fetch job status from queue
    
    return {
      id,
      status: 'pending', // pending | processing | completed | failed
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  })

  // Get job result
  app.get('/:id/result', async (request, reply) => {
    const { id } = request.params as { id: string }

    // TODO: Fetch processed result from database
    
    return {
      id,
      status: 'pending',
      videoUrl: null,
      transcription: null,
      summary: null,
      tags: [],
      processedAt: null,
    }
  })
}
