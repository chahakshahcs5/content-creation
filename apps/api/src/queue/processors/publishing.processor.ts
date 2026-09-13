import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../../prisma/prisma.service';
import { InstagramService } from '../../instagram/instagram.service';
import { QUEUE_NAMES } from '../../common/constants';

interface PublishingJobData {
  postId: string;
}

/**
 * Publishing Worker
 *
 * Handles Instagram publishing jobs from the publishing queue.
 * Publishes processed media to Instagram and updates DB with results.
 */
@Processor(QUEUE_NAMES.PUBLISHING)
export class PublishingWorker extends WorkerHost {
  private readonly logger = new Logger(PublishingWorker.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly instagramService: InstagramService,
  ) {
    super();
  }

  async process(job: Job<PublishingJobData>): Promise<void> {
    const { postId } = job.data;
    this.logger.log(`Publishing job started for post ${postId}`);

    try {
      // Update post status
      await this.prisma.post.update({
        where: { id: postId },
        data: { status: 'PUBLISHING' },
      });

      // Get post with media
      const post = await this.prisma.post.findUnique({
        where: { id: postId },
        include: {
          media: {
            orderBy: { order: 'asc' },
          },
        },
      });

      if (!post) {
        throw new Error(`Post ${postId} not found`);
      }

      // Ensure all media has been processed
      const unprocessedMedia = post.media.filter((m) => !m.processedPath);
      if (unprocessedMedia.length > 0) {
        throw new Error(
          `${unprocessedMedia.length} media items have not been processed yet`,
        );
      }

      // Publish to Instagram
      const result = await this.instagramService.publish(post, post.media);

      // Update post with publishing results
      await this.prisma.post.update({
        where: { id: postId },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          instagramPostId: result.instagramPostId,
          instagramUrl: result.instagramUrl,
        },
      });

      this.logger.log(
        `Post ${postId} published to Instagram: ${result.instagramUrl}`,
      );
    } catch (error) {
      const errorMessage = (error as Error).message;
      this.logger.error(
        `Publishing failed for post ${postId}: ${errorMessage}`,
      );

      await this.prisma.post.update({
        where: { id: postId },
        data: { status: 'FAILED' },
      });

      throw error;
    }
  }
}
