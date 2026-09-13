import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InstagramService } from '../instagram/instagram.service';

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly instagramService: InstagramService,
  ) {}

  /**
   * Get current application settings and connection statuses
   */
  getSettings() {
    return {
      instagram: {
        ...this.instagramService.getStatus(),
        username: this.configService.get<string>(
          'INSTAGRAM_USERNAME',
          '',
        ),
      },
      storage: {
        type: this.configService.get<string>('STORAGE_TYPE', 'local'),
        path: this.configService.get<string>('STORAGE_LOCAL_PATH', './uploads'),
      },
      processing: {
        libreOfficePath: this.configService.get<string>(
          'LIBREOFFICE_PATH',
          'soffice',
        ),
        maxFileSize: this.configService.get<number>(
          'MAX_FILE_SIZE',
          52428800,
        ),
      },
      application: {
        port: this.configService.get<number>('PORT', 3000),
        environment: this.configService.get<string>('NODE_ENV', 'development'),
        corsOrigin: this.configService.get<string>(
          'CORS_ORIGIN',
          'http://localhost:5173',
        ),
      },
    };
  }
}
