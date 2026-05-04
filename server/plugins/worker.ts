import { Queue, Worker } from 'bullmq';
import { KBIndexer } from '../services/knowledgeBase/indexer';
import { getRedisConnection } from '../utils/redis';

let worker: Worker | null = null;
let indexingQueue: Queue | null = null;

export default defineNitroPlugin((nitroApp) => {
  const initWorker = async () => {
    if (process.env.NODE_ENV === 'development' && (global as any).__BULLMQ_WORKER_INITIATED__) {
      return;
    }

    console.log('[BullMQ] Initializing Worker...');
    const connection = getRedisConnection();

    try {
      indexingQueue = new Queue('kb-indexing', { connection });

      worker = new Worker(
        'kb-indexing',
        async (job) => {
          const { documentId, tenantId } = job.data;
          console.log(`[BullMQ] Processing Job ${job.id} | Document: ${documentId} | Tenant: ${tenantId}`);

          if (!documentId || !tenantId) {
            throw new Error(`Invalid job data: documentId=${documentId}, tenantId=${tenantId}`);
          }

          const indexer = new KBIndexer(documentId, tenantId);
          await indexer.index();
          
          console.log(`[BullMQ] Job ${job.id} Finished Successfully`);
        },
        { 
          connection,
          removeOnComplete: { count: 100 },
          removeOnFail: { count: 1000 },
          concurrency: 2
        }
      );

      worker.on('completed', (job) => {
        console.log(`[BullMQ] Job ${job.id} marked as completed`);
      });

      worker.on('failed', (job, err) => {
        console.error(`[BullMQ] Job ${job?.id} FAILED: ${err.message}`);
      });

      worker.on('error', (err) => {
        console.error(`[BullMQ] Worker encountered error:`, err);
      });

      if (process.env.NODE_ENV === 'development') {
        (global as any).__BULLMQ_WORKER_INITIATED__ = true;
      }

      console.log('[BullMQ] Worker is online and listening for jobs');
    } catch (err) {
      console.error('[BullMQ] Initialization FAILED:', err);
    }
  };

  // Run initialization
  initWorker();

  nitroApp.hooks.hook('close', async () => {
    console.log('[BullMQ] Closing Worker...');
    if (worker) await worker.close();
    if (indexingQueue) await indexingQueue.close();
    if (process.env.NODE_ENV === 'development') {
      (global as any).__BULLMQ_WORKER_INITIATED__ = false;
    }
  });
});
