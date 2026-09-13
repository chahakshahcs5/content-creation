import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageProvider } from '../storage.interface';
import { promises as fs } from 'fs';
import { join, dirname } from 'path';

@Injectable()
export class LocalStorageProvider implements StorageProvider {
  private readonly logger = new Logger(LocalStorageProvider.name);
  private readonly basePath: string;
  private readonly publicUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.basePath = this.configService.get<string>('STORAGE_LOCAL_PATH', './uploads');
    this.publicUrl = this.configService.get<string>('PUBLIC_URL', 'http://localhost:3000');
  }

  async save(file: Buffer, filePath: string): Promise<string> {
    const fullPath = join(this.basePath, filePath);
    const dir = dirname(fullPath);

    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(fullPath, file);

    this.logger.debug(`File saved: ${fullPath}`);
    return filePath;
  }

  async get(filePath: string): Promise<Buffer> {
    const fullPath = join(this.basePath, filePath);
    return fs.readFile(fullPath);
  }

  async delete(filePath: string): Promise<void> {
    const fullPath = join(this.basePath, filePath);
    try {
      await fs.unlink(fullPath);
      this.logger.debug(`File deleted: ${fullPath}`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
      this.logger.warn(`File not found for deletion: ${fullPath}`);
    }
  }

  async exists(filePath: string): Promise<boolean> {
    const fullPath = join(this.basePath, filePath);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  getPublicUrl(filePath: string): string {
    return `${this.publicUrl}/uploads/${filePath.replace(/\\/g, '/')}`;
  }

  getAbsolutePath(filePath: string): string {
    return join(process.cwd(), this.basePath, filePath);
  }
}
