import { Queue } from 'bullmq';
import { getRedisConnection } from './redis';

let indexingQueue: Queue | null = null;

export const getIndexingQueue = () => {
  if (!indexingQueue) {
    indexingQueue = new Queue('kb-indexing', { connection: getRedisConnection() });
  }
  return indexingQueue;
};

export const addIndexingJob = async (documentId: string, tenantId: string) => {
  const queue = getIndexingQueue();
  await queue.add('index-doc', { documentId, tenantId }, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  });
};
