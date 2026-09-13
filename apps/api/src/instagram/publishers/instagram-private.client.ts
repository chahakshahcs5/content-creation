import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { accessSync, constants, existsSync, statSync } from 'fs';
import { promisify } from 'util';
import { join } from 'path';

const execFileAsync = promisify(execFile);

interface ScriptResult {
  success: boolean;
  media_id?: string;
  media_code?: string;
  media_url?: string;
  configured?: boolean;
  logged_in?: boolean;
  username?: string;
  error?: string;
}

export interface IgPublishResult {
  mediaId: string;
  mediaCode: string;
  mediaUrl: string;
}

/**
 * Instagram Private API Client
 *
 * Bridges the NestJS backend to the Python instagrapi library.
 * Calls `scripts/instagram_publish.py` as a child process,
 * passing image paths and captions via CLI args.
 *
 * The Python script handles:
 * - Login with username/password
 * - Session persistence (ig_session.json)
 * - Publishing photos and albums via Instagram's private API
 */
@Injectable()
export class InstagramPrivateClient implements OnModuleInit {
  private readonly logger = new Logger(InstagramPrivateClient.name);
  private readonly sessionId: string;
  private readonly username: string;
  private readonly password: string;
  private readonly pythonPath: string;
  private readonly scriptPath: string;

  constructor(private readonly configService: ConfigService) {
    this.sessionId = this.configService.get<string>('INSTAGRAM_SESSION_ID', '');
    this.username = this.configService.get<string>('INSTAGRAM_USERNAME', '');
    this.password = this.configService.get<string>('INSTAGRAM_PASSWORD', '');
    this.pythonPath = this.resolvePythonExecutable();
    this.scriptPath = join(__dirname, '..', '..', '..', '..', 'scripts', 'instagram_publish.py');
  }

  private resolvePythonExecutable(): string {
    const configuredValue = this.configService.get<string>('PYTHON_PATH', 'python');
    const candidates = [configuredValue, process.env.PYTHON_PATH, 'python3', 'python'];

    for (const candidate of candidates) {
      const normalized = candidate?.trim();
      if (!normalized) {
        continue;
      }

      const resolved = this.resolveExecutableCandidate(normalized);
      if (resolved) {
        if (normalized !== resolved && normalized.includes('/')) {
          this.logger.warn(
            `PYTHON_PATH="${normalized}" is not a runnable interpreter; using "${resolved}" instead.`,
          );
        }
        return resolved;
      }
    }

    return 'python3';
  }

  private resolveExecutableCandidate(candidate: string): string | null {
    const directCandidate = candidate.trim();

    if (!directCandidate) {
      return null;
    }

    if (!directCandidate.includes('/') && !directCandidate.includes('\\')) {
      return directCandidate;
    }

    const normalized = directCandidate.replace(/[\\/]$/, '');
    const possiblePaths = new Set<string>([normalized]);

    if (existsSync(normalized) && statSync(normalized).isDirectory()) {
      possiblePaths.add(join(normalized, 'bin', 'python3'));
      possiblePaths.add(join(normalized, 'bin', 'python'));
      possiblePaths.add(join(normalized, 'python3'));
      possiblePaths.add(join(normalized, 'python'));
    }

    for (const possiblePath of possiblePaths) {
      try {
        if (existsSync(possiblePath) && statSync(possiblePath).isFile()) {
          accessSync(possiblePath, constants.X_OK);
          return possiblePath;
        }
      } catch {
        // Ignore invalid executable candidates and keep looking.
      }
    }

    return null;
  }

  async onModuleInit(): Promise<void> {
    if (!this.isConfigured()) {
      this.logger.warn(
        'Instagram credentials not configured. Set INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD.',
      );
    } else {
      this.logger.log(`Instagram configured for @${this.username}`);
    }
  }

  /**
   * Check if credentials or session ID are configured
   */
  isConfigured(): boolean {
    return !!(this.sessionId || (this.username && this.password));
  }

  /**
   * Get the configured username
   */
  getUsername(): string {
    return this.username;
  }

  /**
   * Publish a single photo
   */
  async publishPhoto(
    imagePath: string,
    caption: string,
  ): Promise<IgPublishResult> {
    this.logger.debug(`Publishing photo: ${imagePath}`);

    const result = await this.runScript([
      'photo',
      '--image', imagePath,
      '--caption', caption,
    ]);

    if (!result.success || !result.media_id) {
      throw new Error(result.error || 'Photo upload failed');
    }

    return {
      mediaId: result.media_id,
      mediaCode: result.media_code || '',
      mediaUrl: result.media_url || `https://www.instagram.com/p/${result.media_code}/`,
    };
  }

  /**
   * Publish a carousel / album of photos
   */
  async publishAlbum(
    imagePaths: string[],
    caption: string,
  ): Promise<IgPublishResult> {
    this.logger.debug(`Publishing album with ${imagePaths.length} images`);

    const result = await this.runScript([
      'album',
      '--images', ...imagePaths,
      '--caption', caption,
    ]);

    if (!result.success || !result.media_id) {
      throw new Error(result.error || 'Album upload failed');
    }

    return {
      mediaId: result.media_id,
      mediaCode: result.media_code || '',
      mediaUrl: result.media_url || `https://www.instagram.com/p/${result.media_code}/`,
    };
  }

  /**
   * Get the permalink URL for a media code
   */
  getPermalink(mediaCode: string): string {
    return `https://www.instagram.com/p/${mediaCode}/`;
  }

  /**
   * Execute the Python publishing script
   */
  private async runScript(args: string[]): Promise<ScriptResult> {
    try {
      const { stdout, stderr } = await execFileAsync(
        this.pythonPath,
        [this.scriptPath, ...args],
        {
          env: {
            ...process.env,
            INSTAGRAM_SESSION_ID: this.sessionId,
            INSTAGRAM_USERNAME: this.username,
            INSTAGRAM_PASSWORD: this.password,
          },
          timeout: 120_000, // 2 minute timeout for uploads
          maxBuffer: 10 * 1024 * 1024, // 10 MB
        },
      );

      if (stderr) {
        this.logger.debug(`Python stderr: ${stderr}`);
      }

      const result = JSON.parse(stdout.trim()) as ScriptResult;
      return result;
    } catch (error) {
      const err = error as Error & { stdout?: string; stderr?: string };

      // Try to parse JSON from stdout even on error exit code
      if (err.stdout) {
        try {
          return JSON.parse(err.stdout.trim()) as ScriptResult;
        } catch {
          // stdout wasn't valid JSON
        }
      }

      const message = err.stderr || err.message || 'Unknown error running Instagram script';
      this.logger.error(`Instagram script error: ${message}`);
      throw new Error(`Instagram publish failed: ${message}`);
    }
  }
}
