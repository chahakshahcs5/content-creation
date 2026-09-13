import { Post, Media } from '@prisma/client';

/**
 * Publish result returned by publishers
 */
export interface PublishResult {
  platform: string;
  instagramPostId?: string;
  instagramUrl?: string;
  externalId?: string;
  externalUrl?: string;
  success: boolean;
  error?: string;
}

/**
 * Publisher Interface — Strategy Pattern
 *
 * Each publisher targets a specific social media platform.
 * The architecture supports adding LinkedInPublisher, FacebookPublisher,
 * TwitterPublisher, PinterestPublisher without changing existing code.
 */
export interface Publisher {
  /**
   * The platform name (e.g., 'instagram', 'linkedin', 'facebook')
   */
  readonly platform: string;

  /**
   * Publish a post with its processed media to the target platform
   */
  publish(post: Post, media: Media[]): Promise<PublishResult>;

  /**
   * Check if the publisher is properly configured and can publish
   */
  isConfigured(): boolean;
}

export const PUBLISHERS = 'PUBLISHERS';
