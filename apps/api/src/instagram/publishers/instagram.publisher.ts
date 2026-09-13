import { Injectable, Logger } from '@nestjs/common';
import { Post, Media } from '@prisma/client';
import { Publisher, PublishResult } from '../interfaces/publisher.interface';
import { InstagramPrivateClient } from './instagram-private.client';
import { StorageService } from '../../storage/storage.service';

/**
 * Instagram Publisher
 *
 * Publishes posts to Instagram using the Private API (instagrapi).
 * Supports both single image and carousel (album) posts.
 *
 * Flow for Single Image:
 * 1. Resolve the absolute file path from storage
 * 2. Call Python script via InstagramPrivateClient.publishPhoto()
 *
 * Flow for Carousel:
 * 1. Resolve absolute file paths for all media
 * 2. Call Python script via InstagramPrivateClient.publishAlbum()
 */
@Injectable()
export class InstagramPublisher implements Publisher {
  private readonly logger = new Logger(InstagramPublisher.name);
  readonly platform = 'instagram';

  constructor(
    private readonly privateClient: InstagramPrivateClient,
    private readonly storageService: StorageService,
  ) {}

  isConfigured(): boolean {
    return this.privateClient.isConfigured();
  }

  async publish(post: Post, media: Media[]): Promise<PublishResult> {
    this.logger.log(`Publishing post ${post.id} (${post.type}) to Instagram`);

    try {
      if (!this.isConfigured()) {
        throw new Error('Instagram credentials are not configured');
      }

      // Build caption with hashtags
      const fullCaption = this.buildCaption(post.caption, post.hashtags);

      let result: { mediaId: string; mediaCode: string; mediaUrl: string };

      if (post.type === 'CAROUSEL' && media.length > 1) {
        result = await this.publishCarousel(media, fullCaption);
      } else {
        result = await this.publishSingleImage(media[0], fullCaption);
      }

      this.logger.log(`Post ${post.id} published: ${result.mediaUrl}`);

      return {
        platform: this.platform,
        instagramPostId: result.mediaId,
        instagramUrl: result.mediaUrl,
        externalId: result.mediaId,
        externalUrl: result.mediaUrl,
        success: true,
      };
    } catch (error) {
      const errorMessage = (error as Error).message;
      this.logger.error(
        `Failed to publish post ${post.id}: ${errorMessage}`,
      );

      return {
        platform: this.platform,
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Publish a single image post
   */
  private async publishSingleImage(
    media: Media,
    caption: string,
  ) {
    const imagePath = this.storageService.getAbsolutePath(media.processedPath!);
    return this.privateClient.publishPhoto(imagePath, caption);
  }

  /**
   * Publish a carousel / album post
   */
  private async publishCarousel(
    media: Media[],
    caption: string,
  ) {
    const imagePaths = media.map(
      (item) => this.storageService.getAbsolutePath(item.processedPath!),
    );
    return this.privateClient.publishAlbum(imagePaths, caption);
  }

  /**
   * Build full caption with hashtags appended
   */
  private buildCaption(caption: string, hashtags: string[]): string {
    if (!hashtags || hashtags.length === 0) return caption;

    const hashtagString = hashtags
      .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
      .join(' ');

    return `${caption}\n\n${hashtagString}`;
  }
}
