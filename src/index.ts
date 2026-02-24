import Fastify from 'fastify'
import cors from '@fastify/cors'
import { ingestRoutes } from './api/ingest.js'
import { jobRoutes } from './api/jobs.js'

const app = Fastify({
  logger: true,
})

// Register plugins
await app.register(cors, {
  origin: true,
})

// Register routes
await app.register(ingestRoutes, { prefix: '/api/ingest' })
await app.register(jobRoutes, { prefix: '/api/jobs' })

// Health check
app.get('/health', async () => ({ status: 'ok' }))

// Start server
const start = async () => {
  try {
    await app.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
