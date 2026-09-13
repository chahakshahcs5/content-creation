import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../../prisma/prisma.service';
import { ProcessingService } from '../../processing/processing.service';
import { QueueService } from '../queue.service';
import { QUEUE_NAMES } from '../../common/constants';
import { PostStatus, JobStatus } from '@prisma/client';

interface ProcessingJobData {
  postId: string;
}

/**
 * Processing Worker
 *
 * Handles file processing jobs from the processing queue.
 * Runs the appropriate file processor and updates DB status.
 */
@Processor(QUEUE_NAMES.PROCESSING)
export class ProcessingWorker extends WorkerHost {
  private readonly logger = new Logger(ProcessingWorker.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly processingService: ProcessingService,
    private readonly queueService: QueueService,
  ) {
    super();
  }

  async process(job: Job<ProcessingJobData>): Promise<void> {
    const { postId } = job.data;
    this.logger.log(`Processing job started for post ${postId}`);

    // Find or create processing job record
    const processingJob = await this.prisma.processingJob.create({
      data: {
        postId,
        status: 'PROCESSING',
        startedAt: new Date(),
      },
    });

    try {
      // Update post status to PROCESSING
      await this.prisma.post.update({
        where: { id: postId },
        data: { status: 'PROCESSING' },
      });

      // Get media for this post
      const media = await this.prisma.media.findMany({
        where: { postId },
        orderBy: { order: 'asc' },
      });

      if (media.length === 0) {
        throw new Error('No media found for post');
      }

      // Process media through the appropriate processor
      const results = await this.processingService.processMedia(postId, media);

      // Update media records with processed paths and dimensions
      for (const result of results) {
        // For PPTX, we need to create new media records for each slide
        if (results.length > 1 && media.length === 1) {
          // This is a PPTX that generated multiple slides
          if (result.order === 1) {
            // Update the original media record for the first slide
            await this.prisma.media.update({
              where: { id: result.mediaId },
              data: {
                processedPath: result.processedPath,
                width: result.width,
                height: result.height,
                mimeType: 'image/jpeg',
              },
            });
          } else {
            // Create new media records for additional slides
            await this.prisma.media.create({
              data: {
                postId,
                originalPath: media[0].originalPath,
                processedPath: result.processedPath,
                order: result.order,
                mimeType: 'image/jpeg',
                width: result.width,
                height: result.height,
              },
            });
          }
        } else {
          // Single image — update existing record
          await this.prisma.media.update({
            where: { id: result.mediaId },
            data: {
              processedPath: result.processedPath,
              width: result.width,
              height: result.height,
            },
          });
        }
      }

      // Update post type for multi-slide PPTX
      if (results.length > 1) {
        await this.prisma.post.update({
          where: { id: postId },
          data: { type: 'CAROUSEL' },
        });
      }

      // Mark processing as complete
      await this.prisma.processingJob.update({
        where: { id: processingJob.id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      // Update post status
      await this.prisma.post.update({
        where: { id: postId },
        data: { status: 'PROCESSED' },
      });

      // Auto-queue publishing if post was not a draft
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
      });

      if (post && post.status === 'PROCESSED') {
        // Check if we should auto-publish (non-draft posts)
        await this.queueService.addPublishingJob(postId);
      }

      this.logger.log(`Processing complete for post ${postId}`);
    } catch (error) {
      const errorMessage = (error as Error).message;
      this.logger.error(
        `Processing failed for post ${postId}: ${errorMessage}`,
      );

      // Update processing job with error
      await this.prisma.processingJob.update({
        where: { id: processingJob.id },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          error: errorMessage,
        },
      });

      // Update post status to FAILED
      await this.prisma.post.update({
        where: { id: postId },
        data: { status: 'FAILED' },
      });

      throw error;
    }
  }
}
