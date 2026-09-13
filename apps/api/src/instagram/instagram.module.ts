import { Module } from '@nestjs/common';
import { InstagramService } from './instagram.service';
import { InstagramPublisher } from './publishers/instagram.publisher';
import { InstagramPrivateClient } from './publishers/instagram-private.client';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  providers: [InstagramService, InstagramPublisher, InstagramPrivateClient],
  exports: [InstagramService],
})
export class InstagramModule {}
