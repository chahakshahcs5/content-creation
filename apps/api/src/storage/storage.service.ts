import { Injectable, Inject, Logger } from '@nestjs/common';
import { StorageProvider, STORAGE_PROVIDER } from './storage.interface';

/**
 * Storage Service — Facade over the active storage provider.
 * All modules should inject this service, not the provider directly.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    @Inject(STORAGE_PROVIDER)
    private readonly provider: StorageProvider,
  ) {}

  async save(file: Buffer, filePath: string): Promise<string> {
    this.logger.debug(`Saving file: ${filePath}`);
    return this.provider.save(file, filePath);
  }

  async get(filePath: string): Promise<Buffer> {
    return this.provider.get(filePath);
  }

  async delete(filePath: string): Promise<void> {
    return this.provider.delete(filePath);
  }

  async exists(filePath: string): Promise<boolean> {
    return this.provider.exists(filePath);
  }

  getPublicUrl(filePath: string): string {
    return this.provider.getPublicUrl(filePath);
  }

  getAbsolutePath(filePath: string): string {
    return this.provider.getAbsolutePath(filePath);
  }
}
