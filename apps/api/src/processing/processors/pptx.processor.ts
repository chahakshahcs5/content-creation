import { Injectable, Logger } from '@nestjs/common';
import { Media } from '@prisma/client';
import { FileProcessor, ProcessedMedia } from '../interfaces/file-processor.interface';
import { StorageService } from '../../storage/storage.service';
import { PptxConverterService } from '../services/pptx-converter.service';
import { WatermarkRemoverService } from '../services/watermark-remover.service';
import { ImageOptimizerService } from '../services/image-optimizer.service';
import { isPptxMime } from '../../common/utils/file.utils';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { promises as fs, existsSync } from 'fs';

/**
 * PPTX Processor
 *
 * Handles PPTX uploads:
 * Pipeline: PPTX Watermark Removal (notebooklm-watermark-remover directly on PPTX)
 *           → Convert to Slide Images → Optimization → Save
 */
@Injectable()
export class PptxProcessor implements FileProcessor {
  private readonly logger = new Logger(PptxProcessor.name);

  constructor(
    private readonly storageService: StorageService,
    private readonly pptxConverter: PptxConverterService,
    private readonly watermarkRemover: WatermarkRemoverService,
    private readonly imageOptimizer: ImageOptimizerService,
    private readonly configService: ConfigService,
  ) { }

  supports(mimeType: string): boolean {
    return isPptxMime(mimeType);
  }

  async process(postId: string, media: Media[]): Promise<ProcessedMedia[]> {
    this.logger.log(`Processing PPTX for post ${postId}`);

    // PPTX uploads will have exactly one media entry (the PPTX file)
    const pptxMedia = media[0];
    if (!pptxMedia) {
      throw new Error('No PPTX media found for processing');
    }

    const basePath = this.configService.get<string>('STORAGE_LOCAL_PATH', './uploads');
    const pptxAbsolutePath = join(basePath, pptxMedia.originalPath);
    const tempDir = join(basePath, 'tmp', `pptx_${postId}_${Date.now()}`);
    const processedDir = join('processed', postId);

    try {
      await fs.mkdir(tempDir, { recursive: true });

      // Step 1: Remove watermark directly from PPTX using notebooklm-watermark-remover
      this.logger.debug('Step 1: Removing watermark directly from PPTX presentation');
      const cleanPptxPath = join(tempDir, 'cleaned_presentation.pptx');
      const wmRemoved = await this.watermarkRemover.removeWatermarkFile(
        pptxAbsolutePath,
        cleanPptxPath,
      );

      const targetPptxPath = wmRemoved && existsSync(cleanPptxPath)
        ? cleanPptxPath
        : pptxAbsolutePath;

      if (wmRemoved) {
        this.logger.debug('Watermark successfully removed from PPTX file');
      } else {
        this.logger.warn('Direct PPTX watermark removal bypassed or failed, using original file');
      }

      // Step 2: Convert cleaned PPTX to individual slide images
      this.logger.debug('Step 2: Converting PPTX slides to images');
      const slideImagePaths = await this.pptxConverter.convertToImages(
        targetPptxPath,
        tempDir,
      );

      const results: ProcessedMedia[] = [];

      // Step 3: Process and optimize each slide image for Instagram
      for (let i = 0; i < slideImagePaths.length; i++) {
        const slidePath = slideImagePaths[i];
        const slideOrder = i + 1;

        this.logger.debug(`Optimizing slide ${slideOrder}/${slideImagePaths.length}`);

        let slideBuffer = await fs.readFile(slidePath);

        // If PPTX-level removal failed, attempt image-level watermark removal fallback
        if (!wmRemoved) {
          slideBuffer = await this.watermarkRemover.removeWatermark(slideBuffer, '.png');
        }

        // Optimize image for Instagram Carousel
        const optimized = await this.imageOptimizer.optimize(slideBuffer, {
          format: 'jpeg',
          maxWidth: 1080,
          maxHeight: 1080,
        });

        // Save processed slide
        const processedPath = join(processedDir, `slide_${slideOrder}.jpg`);
        await this.storageService.save(optimized.buffer, processedPath);

        results.push({
          mediaId: pptxMedia.id,
          processedPath,
          width: optimized.width,
          height: optimized.height,
          order: slideOrder,
        });

        this.logger.debug(
          `Slide ${slideOrder} processed: ${optimized.width}x${optimized.height}`,
        );
      }

      // Clean up temp directory
      await fs.rm(tempDir, { recursive: true, force: true });

      this.logger.log(
        `PPTX processing complete: ${results.length} slides for post ${postId}`,
      );

      return results;
    } catch (error) {
      // Clean up on failure
      try {
        await fs.rm(tempDir, { recursive: true, force: true });
      } catch {
        // Ignore cleanup errors
      }
      throw error;
    }
  }
}
