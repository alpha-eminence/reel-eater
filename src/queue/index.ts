import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { config } from '../config.js';

const connection = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null,
});

export const videoQueue = new Queue('video-analysis', {
  connection,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  },
});

export { connection };
