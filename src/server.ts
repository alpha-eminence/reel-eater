import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config.js';
import { apiRoutes } from './api/routes.js';

const app = Fastify({
  logger: true,
});

// Register plugins
await app.register(cors, {
  origin: config.frontendUrl,
});

// Register API routes
await app.register(apiRoutes);

// Health check
app.get('/health', async () => ({
  status: 'ok',
  timestamp: new Date().toISOString(),
}));

// Start server
try {
  await app.listen({ port: config.port, host: '0.0.0.0' });
  console.log(`Server listening on port ${config.port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
