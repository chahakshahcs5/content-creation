import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE_NAMES, JOB_NAMES } from '../common/constants';

/**
 * Queue Service
 *
 * Typed job producers for adding processing and publishing jobs
 * to the appropriate BullMQ queues.
 */
@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.PROCESSING)
    private readonly processingQueue: Queue,

    @InjectQueue(QUEUE_NAMES.PUBLISHING)
    private readonly publishingQueue: Queue,
  ) {}

  /**
   * Add a file processing job to the processing queue
   */
  async addProcessingJob(postId: string): Promise<void> {
    this.logger.log(`Adding processing job for post ${postId}`);

    await this.processingQueue.add(
      JOB_NAMES.PROCESS_FILE,
      { postId },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    );
  }

  /**
   * Add a publishing job to the publishing queue
   */
  async addPublishingJob(postId: string): Promise<void> {
    this.logger.log(`Adding publishing job for post ${postId}`);

    await this.publishingQueue.add(
      JOB_NAMES.PUBLISH_POST,
      { postId },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 10000,
        },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    );
  }

  /**
   * Get queue stats for dashboard
   */
  async getQueueStats(): Promise<{
    processing: { waiting: number; active: number; failed: number };
    publishing: { waiting: number; active: number; failed: number };
  }> {
    const [
      processingWaiting,
      processingActive,
      processingFailed,
      publishingWaiting,
      publishingActive,
      publishingFailed,
    ] = await Promise.all([
      this.processingQueue.getWaitingCount(),
      this.processingQueue.getActiveCount(),
      this.processingQueue.getFailedCount(),
      this.publishingQueue.getWaitingCount(),
      this.publishingQueue.getActiveCount(),
      this.publishingQueue.getFailedCount(),
    ]);

    return {
      processing: {
        waiting: processingWaiting,
        active: processingActive,
        failed: processingFailed,
      },
      publishing: {
        waiting: publishingWaiting,
        active: publishingActive,
        failed: publishingFailed,
      },
    };
  }
}
