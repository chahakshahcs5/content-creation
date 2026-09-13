import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QUEUE_NAMES } from '../common/constants';
import { QueueService } from './queue.service';
import { ProcessingWorker } from './processors/processing.processor';
import { PublishingWorker } from './processors/publishing.processor';
import { ProcessingModule } from '../processing/processing.module';
import { InstagramModule } from '../instagram/instagram.module';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.PROCESSING },
      { name: QUEUE_NAMES.PUBLISHING },
      { name: QUEUE_NAMES.RETRY },
    ),
    ProcessingModule,
    InstagramModule,
  ],
  providers: [QueueService, ProcessingWorker, PublishingWorker],
  exports: [QueueService],
})
export class QueueModule {}
