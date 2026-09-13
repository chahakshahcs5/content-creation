import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [
    MulterModule.register({
      storage: memoryStorage(), // Store in memory buffer, then save via StorageService
    }),
    QueueModule,
  ],
  controllers: [UploadController],
  providers: [UploadService],
})
export class UploadModule {}
