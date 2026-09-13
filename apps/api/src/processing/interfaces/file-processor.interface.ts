import { Media } from '@prisma/client';

/**
 * Processed media result returned by file processors
 */
export interface ProcessedMedia {
  mediaId: string;
  processedPath: string;
  width: number;
  height: number;
  order: number;
}

/**
 * File Processor Interface — Strategy Pattern
 *
 * Each processor declares which MIME types it supports and
 * implements the processing logic for those file types.
 */
export interface FileProcessor {
  /**
   * Check if this processor can handle the given MIME type
   */
  supports(mimeType: string): boolean;

  /**
   * Process the uploaded media files for a given post.
   * This includes any conversion, watermark removal, and optimization.
   *
   * @param postId - The post ID for context
   * @param media - Array of media records to process
   * @returns Array of processed media results
   */
  process(postId: string, media: Media[]): Promise<ProcessedMedia[]>;
}

export const FILE_PROCESSORS = 'FILE_PROCESSORS';
