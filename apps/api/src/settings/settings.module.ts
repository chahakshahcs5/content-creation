import { Module } from '@nestjs/common';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { InstagramModule } from '../instagram/instagram.module';

@Module({
  imports: [InstagramModule],
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
