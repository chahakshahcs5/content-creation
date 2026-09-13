import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import {
  IMAGE_MAX_DIMENSION,
  IMAGE_QUALITY,
} from '../../common/constants';

export interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  stripMetadata?: boolean;
}

export interface OptimizeResult {
  buffer: Buffer;
  width: number;
  height: number;
  format: string;
  size: number;
}

/**
 * Image Optimizer Service
 *
 * Uses Sharp to resize, compress, strip metadata,
 * and convert images for Instagram publishing.
 */
@Injectable()
export class ImageOptimizerService {
  private readonly logger = new Logger(ImageOptimizerService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Optimize an image buffer for Instagram
   */
  async optimize(
    input: Buffer,
    options: OptimizeOptions = {},
  ): Promise<OptimizeResult> {
    const {
      maxWidth = IMAGE_MAX_DIMENSION,
      maxHeight = IMAGE_MAX_DIMENSION,
      quality = IMAGE_QUALITY,
      format = 'jpeg',
      stripMetadata = true,
    } = options;

    this.logger.debug(
      `Optimizing image: maxWidth=${maxWidth}, maxHeight=${maxHeight}, quality=${quality}, format=${format}`,
    );

    let pipeline = sharp(input);

    // Strip metadata
    if (stripMetadata) {
      pipeline = pipeline.withMetadata({});
    }

    // Resize — fit within Instagram's max dimensions while maintaining aspect ratio
    pipeline = pipeline.resize(maxWidth, maxHeight, {
      fit: 'inside',
      withoutEnlargement: true,
    });

    // Format conversion and compression
    switch (format) {
      case 'jpeg':
        pipeline = pipeline.jpeg({ quality, mozjpeg: true });
        break;
      case 'png':
        pipeline = pipeline.png({ quality, compressionLevel: 9 });
        break;
      case 'webp':
        pipeline = pipeline.webp({ quality });
        break;
    }

    const buffer = await pipeline.toBuffer();
    const metadata = await sharp(buffer).metadata();

    const result: OptimizeResult = {
      buffer,
      width: metadata.width || maxWidth,
      height: metadata.height || maxHeight,
      format,
      size: buffer.length,
    };

    this.logger.debug(
      `Image optimized: ${result.width}x${result.height}, ${result.size} bytes`,
    );

    return result;
  }

  /**
   * Get metadata for an image buffer
   */
  async getMetadata(input: Buffer): Promise<sharp.Metadata> {
    return sharp(input).metadata();
  }
}
