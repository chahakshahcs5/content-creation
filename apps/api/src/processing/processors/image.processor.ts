import { Injectable, Logger } from '@nestjs/common';
import { Media } from '@prisma/client';
import { FileProcessor, ProcessedMedia } from '../interfaces/file-processor.interface';
import { StorageService } from '../../storage/storage.service';
import { WatermarkRemoverService } from '../services/watermark-remover.service';
import { ImageOptimizerService } from '../services/image-optimizer.service';
import { isImageMime } from '../../common/utils/file.utils';
import { join } from 'path';

/**
 * Image Processor
 *
 * Handles single image uploads (PNG, JPG, JPEG, WEBP).
 * Pipeline: Read → Watermark Removal → Optimization → Save
 */
@Injectable()
export class ImageProcessor implements FileProcessor {
  private readonly logger = new Logger(ImageProcessor.name);

  constructor(
    private readonly storageService: StorageService,
    private readonly watermarkRemover: WatermarkRemoverService,
    private readonly imageOptimizer: ImageOptimizerService,
  ) {}

  supports(mimeType: string): boolean {
    return isImageMime(mimeType);
  }

  async process(postId: string, media: Media[]): Promise<ProcessedMedia[]> {
    this.logger.log(`Processing ${media.length} image(s) for post ${postId}`);
    const results: ProcessedMedia[] = [];

    for (const item of media) {
      this.logger.debug(`Processing media ${item.id}: ${item.originalPath}`);

      // Read original file
      const originalBuffer = await this.storageService.get(item.originalPath);

      // Step 1: Remove watermark
      const cleanBuffer = await this.watermarkRemover.removeWatermark(originalBuffer);

      // Step 2: Optimize image
      const optimized = await this.imageOptimizer.optimize(cleanBuffer, {
        format: 'jpeg',
      });

      // Step 3: Save processed file
      const processedPath = join(
        'processed',
        postId,
        `image_${item.order}.jpg`,
      );
      await this.storageService.save(optimized.buffer, processedPath);

      results.push({
        mediaId: item.id,
        processedPath,
        width: optimized.width,
        height: optimized.height,
        order: item.order,
      });

      this.logger.debug(
        `Media ${item.id} processed: ${optimized.width}x${optimized.height}, ${optimized.size} bytes`,
      );
    }

    return results;
  }
}
