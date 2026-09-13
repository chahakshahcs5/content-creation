import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get dashboard statistics
   */
  async getStats() {
    const [total, published, failed, drafts, processing, recentPosts] =
      await Promise.all([
        this.prisma.post.count(),
        this.prisma.post.count({ where: { status: 'PUBLISHED' } }),
        this.prisma.post.count({ where: { status: 'FAILED' } }),
        this.prisma.post.count({ where: { status: 'DRAFT' } }),
        this.prisma.post.count({
          where: { status: { in: ['PROCESSING', 'PUBLISHING'] } },
        }),
        this.prisma.post.findMany({
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            media: {
              take: 1,
              orderBy: { order: 'asc' },
            },
          },
        }),
      ]);

    return {
      stats: {
        total,
        published,
        failed,
        drafts,
        processing,
      },
      recentActivity: recentPosts.map((post) => ({
        id: post.id,
        type: post.type,
        status: post.status,
        caption:
          post.caption.length > 80
            ? `${post.caption.substring(0, 80)}...`
            : post.caption,
        createdAt: post.createdAt,
        publishedAt: post.publishedAt,
        instagramUrl: post.instagramUrl,
        mediaCount: post.media.length,
      })),
    };
  }
}
