import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { StorageService } from '../storage/storage.service';
import { QueryPostsDto } from './dto/query-posts.dto';
import { PaginationMeta } from '../common/dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queueService: QueueService,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Get paginated list of posts with filters
   */
  async findAll(query: QueryPostsDto) {
    const where: Prisma.PostWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.type) {
      where.type = query.type;
    }

    if (query.search) {
      where.caption = {
        contains: query.search,
        mode: 'insensitive',
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        include: {
          media: {
            orderBy: { order: 'asc' },
          },
          _count: {
            select: { media: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.post.count({ where }),
    ]);

    // Add public URLs to media
    const itemsWithUrls = items.map((post) => ({
      ...post,
      media: post.media.map((m) => ({
        ...m,
        originalUrl: this.storageService.getPublicUrl(m.originalPath),
        processedUrl: m.processedPath
          ? this.storageService.getPublicUrl(m.processedPath)
          : null,
      })),
    }));

    return {
      items: itemsWithUrls,
      meta: new PaginationMeta(total, query.page, query.limit),
    };
  }

  /**
   * Get a single post by ID
   */
  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        media: {
          orderBy: { order: 'asc' },
        },
        processingJobs: {
          orderBy: { startedAt: 'desc' },
        },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} not found`);
    }

    return {
      ...post,
      media: post.media.map((m) => ({
        ...m,
        originalUrl: this.storageService.getPublicUrl(m.originalPath),
        processedUrl: m.processedPath
          ? this.storageService.getPublicUrl(m.processedPath)
          : null,
      })),
    };
  }

  /**
   * Publish a processed post
   */
  async publish(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} not found`);
    }

    if (post.status === 'PUBLISHED') {
      return { message: 'Post is already published' };
    }

    // If post is a draft, start processing first
    if (post.status === 'DRAFT') {
      await this.prisma.post.update({
        where: { id },
        data: { status: 'PROCESSING' },
      });
      await this.queueService.addProcessingJob(id);
      return { message: 'Post queued for processing and publishing' };
    }

    // If post is processed, queue publishing
    if (post.status === 'PROCESSED') {
      await this.queueService.addPublishingJob(id);
      return { message: 'Post queued for publishing' };
    }

    return { message: `Post is currently ${post.status.toLowerCase()}` };
  }

  /**
   * Retry a failed post
   */
  async retry(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} not found`);
    }

    if (post.status !== 'FAILED') {
      return { message: 'Only failed posts can be retried' };
    }

    // Reset status and requeue processing
    await this.prisma.post.update({
      where: { id },
      data: { status: 'PROCESSING' },
    });

    await this.queueService.addProcessingJob(id);
    this.logger.log(`Post ${id} queued for retry`);

    return { message: 'Post queued for retry' };
  }

  /**
   * Delete a post and its associated media files
   */
  async remove(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: { media: true },
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} not found`);
    }

    // Delete media files from storage
    for (const media of post.media) {
      try {
        await this.storageService.delete(media.originalPath);
        if (media.processedPath) {
          await this.storageService.delete(media.processedPath);
        }
      } catch (error) {
        this.logger.warn(
          `Failed to delete media file: ${(error as Error).message}`,
        );
      }
    }

    // Delete post (cascading delete handles media and processing jobs)
    await this.prisma.post.delete({ where: { id } });

    this.logger.log(`Post ${id} deleted`);
    return { message: 'Post deleted successfully' };
  }
}
