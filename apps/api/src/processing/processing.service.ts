import { Injectable, Logger } from '@nestjs/common';
import { Media } from '@prisma/client';
import {
  FileProcessor,
  ProcessedMedia,
} from './interfaces/file-processor.interface';
import { ImageProcessor } from './processors/image.processor';
import { PptxProcessor } from './processors/pptx.processor';

/**
 * Processing Service
 *
 * Registry of file processors. Automatically selects the correct
 * processor based on the file's MIME type using the Strategy Pattern.
 */
@Injectable()
export class ProcessingService {
  private readonly logger = new Logger(ProcessingService.name);
  private readonly processors: FileProcessor[];

  constructor(
    private readonly imageProcessor: ImageProcessor,
    private readonly pptxProcessor: PptxProcessor,
  ) {
    // Register all available processors
    this.processors = [this.imageProcessor, this.pptxProcessor];
    this.logger.log(`Registered ${this.processors.length} file processors`);
  }

  /**
   * Find the appropriate processor for the given MIME type
   */
  getProcessor(mimeType: string): FileProcessor | undefined {
    return this.processors.find((p) => p.supports(mimeType));
  }

  /**
   * Process media files for a post.
   * Automatically selects the correct processor based on the MIME type
   * of the first media item.
   */
  async processMedia(
    postId: string,
    media: Media[],
  ): Promise<ProcessedMedia[]> {
    if (media.length === 0) {
      throw new Error('No media to process');
    }

    const mimeType = media[0].mimeType;
    const processor = this.getProcessor(mimeType);

    if (!processor) {
      throw new Error(`No processor found for MIME type: ${mimeType}`);
    }

    this.logger.log(
      `Processing post ${postId} with ${processor.constructor.name}`,
    );

    return processor.process(postId, media);
  }
}
