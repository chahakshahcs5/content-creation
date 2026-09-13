import { Injectable, Logger } from '@nestjs/common';
import { Post, Media } from '@prisma/client';
import { PublishResult } from './interfaces/publisher.interface';
import { InstagramPublisher } from './publishers/instagram.publisher';

/**
 * Instagram Service
 *
 * Orchestration layer for publishing.
 * Currently supports Instagram only, but the architecture
 * allows adding more publishers (LinkedIn, Facebook, etc.)
 * without modifying this service — just register new publishers.
 */
@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);

  constructor(
    private readonly instagramPublisher: InstagramPublisher,
  ) {}

  /**
   * Publish a post to Instagram
   */
  async publish(post: Post, media: Media[]): Promise<PublishResult> {
    this.logger.log(`Publishing post ${post.id} to Instagram`);

    const result = await this.instagramPublisher.publish(post, media);

    if (!result.success) {
      throw new Error(result.error || 'Instagram publishing failed');
    }

    return result;
  }

  /**
   * Check if Instagram is properly configured
   */
  isConfigured(): boolean {
    return this.instagramPublisher.isConfigured();
  }

  /**
   * Get connection status
   */
  getStatus(): { connected: boolean; platform: string } {
    return {
      connected: this.isConfigured(),
      platform: 'instagram',
    };
  }
}
