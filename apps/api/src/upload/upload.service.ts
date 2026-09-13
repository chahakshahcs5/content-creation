import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { QueueService } from '../queue/queue.service';
import { UploadDto } from './dto/upload.dto';
import { isImageMime, isPptxMime, generateUniqueFilename } from '../common/utils/file.utils';
import { join } from 'path';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly queueService: QueueService,
  ) {}

  /**
   * Handle file upload: store file, create DB records, enqueue processing
   */
  async handleUpload(
    file: Express.Multer.File,
    dto: UploadDto,
  ): Promise<{ postId: string; status: string }> {
    this.logger.log(`Upload received: ${file.originalname} (${file.mimetype})`);

    // Validate file type
    if (!isImageMime(file.mimetype) && !isPptxMime(file.mimetype)) {
      throw new BadRequestException(
        `Unsupported file type: ${file.mimetype}. Supported: PNG, JPG, JPEG, WEBP, PPTX`,
      );
    }

    // Determine post type based on file
    const postType = isPptxMime(file.mimetype) ? 'CAROUSEL' : 'IMAGE';

    // Store the original file
    const filename = generateUniqueFilename(file.originalname);
    const storagePath = join('originals', filename);
    await this.storageService.save(file.buffer, storagePath);

    // Create post record
    const post = await this.prisma.post.create({
      data: {
        type: postType,
        status: dto.action === 'draft' ? 'DRAFT' : 'PROCESSING',
        caption: dto.caption || '',
        hashtags: dto.hashtags || [],
        altText: dto.altText,
        media: {
          create: {
            originalPath: storagePath,
            order: 1,
            mimeType: file.mimetype,
          },
        },
      },
      include: { media: true },
    });

    this.logger.log(`Post created: ${post.id} (type: ${postType})`);

    // If not a draft, enqueue processing immediately
    if (dto.action !== 'draft') {
      await this.queueService.addProcessingJob(post.id);
      this.logger.log(`Processing job enqueued for post ${post.id}`);
    }

    return {
      postId: post.id,
      status: post.status,
    };
  }
}
