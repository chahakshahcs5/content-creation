import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { promises as fs, existsSync, statSync } from 'fs';
import { join, isAbsolute, resolve } from 'path';
import { tmpdir } from 'os';
import { randomBytes } from 'crypto';

const execFileAsync = promisify(execFile);

/**
 * Watermark Remover Service
 *
 * Integrates notebooklm-watermark-remover python tool to detect and remove
 * NotebookLM watermarks from images, PPTX files, and PDFs using computer vision (inpainting).
 */
@Injectable()
export class WatermarkRemoverService {
  private readonly logger = new Logger(WatermarkRemoverService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Resolve the path to the Python executable safely across OS environments.
   * Prevents EACCES errors if PYTHON_PATH points to a directory (e.g. /usr/local/python/current).
   */
  private getPythonPath(): string {
    const envPath = this.configService.get<string>('PYTHON_PATH');

    if (envPath) {
      if (existsSync(envPath)) {
        try {
          const stat = statSync(envPath);
          if (stat.isDirectory()) {
            const candidates = [
              join(envPath, 'bin', 'python3'),
              join(envPath, 'bin', 'python'),
              join(envPath, 'python.exe'),
              join(envPath, 'Scripts', 'python.exe'),
            ];
            for (const candidate of candidates) {
              if (existsSync(candidate) && !statSync(candidate).isDirectory()) {
                this.logger.debug(`Resolved Python binary from directory: ${candidate}`);
                return candidate;
              }
            }
          } else {
            return envPath;
          }
        } catch {
          // Ignore stat errors
        }
      } else {
        // Executable name like 'python3' or 'python'
        return envPath;
      }
    }

    return 'python3';
  }

  /**
   * Resolve the path to watermark_remover.py script robustly across environments.
   */
  private getScriptPath(): string {
    const envPath = this.configService.get<string>('WATERMARK_REMOVER_SCRIPT_PATH');
    const cwd = process.cwd();

    const candidatePaths: string[] = [];

    if (envPath) {
      if (isAbsolute(envPath)) {
        candidatePaths.push(envPath);
      } else {
        candidatePaths.push(join(cwd, envPath));
        candidatePaths.push(resolve(cwd, '..', envPath));
        // Handle case where envPath is 'apps/api/scripts/...' but cwd is already 'apps/api'
        if (envPath.startsWith('apps/api/')) {
          candidatePaths.push(join(cwd, envPath.replace(/^apps\/api\//, '')));
        }
      }
    }

    // Default fallback resolution paths
    candidatePaths.push(
      join(cwd, 'scripts/watermark_remover.py'),
      join(cwd, 'apps/api/scripts/watermark_remover.py'),
      resolve(__dirname, '../../../scripts/watermark_remover.py'),
      resolve(__dirname, '../../../../scripts/watermark_remover.py'),
      resolve(__dirname, '../../scripts/watermark_remover.py'),
    );

    for (const candidate of candidatePaths) {
      if (existsSync(candidate) && !statSync(candidate).isDirectory()) {
        this.logger.debug(`Found watermark remover script at: ${candidate}`);
        return candidate;
      }
    }

    this.logger.error(`Watermark remover script not found. Checked: ${candidatePaths.join(', ')}`);
    return candidatePaths[0];
  }

  /**
   * Remove watermark from an image buffer using watermark_remover.py.
   *
   * @param input Buffer containing the original image
   * @param extension Optional file extension (default: '.png')
   * @returns Cleaned image Buffer, or original input Buffer if removal fails
   */
  async removeWatermark(input: Buffer, extension = '.png'): Promise<Buffer> {
    this.logger.debug('Starting watermark_remover on image buffer');

    const randomId = randomBytes(6).toString('hex');
    const ext = extension.startsWith('.') ? extension : `.${extension}`;
    const tempInputPath = join(tmpdir(), `wm_in_${Date.now()}_${randomId}${ext}`);
    const tempOutputPath = join(tmpdir(), `wm_out_${Date.now()}_${randomId}${ext}`);

    try {
      // Write input buffer to temp file
      await fs.writeFile(tempInputPath, input);

      // Process file using Python tool
      const success = await this.removeWatermarkFile(tempInputPath, tempOutputPath);

      if (success && existsSync(tempOutputPath)) {
        const cleanedBuffer = await fs.readFile(tempOutputPath);
        this.logger.debug('Watermark removal completed successfully');
        return cleanedBuffer;
      }

      this.logger.warn('Watermark removal output file not found, returning original buffer');
      return input;
    } catch (error) {
      this.logger.error(`Watermark removal failed: ${(error as Error).message}`);
      return input;
    } finally {
      // Cleanup temporary files
      await Promise.all([
        fs.unlink(tempInputPath).catch(() => {}),
        fs.unlink(tempOutputPath).catch(() => {}),
      ]);
    }
  }

  /**
   * Remove watermark from a file on disk (Image, PPTX, or PDF) using watermark_remover.py.
   *
   * @param inputPath Path to the source file
   * @param outputPath Path where the cleaned file should be saved
   * @returns Promise<boolean> True if processing succeeded, false otherwise
   */
  async removeWatermarkFile(inputPath: string, outputPath: string): Promise<boolean> {
    const pythonPath = this.getPythonPath();
    const scriptPath = this.getScriptPath();

    if (!existsSync(scriptPath)) {
      this.logger.error(`watermark_remover script not found at ${scriptPath}`);
      return false;
    }

    this.logger.debug(`Running watermark_remover: ${pythonPath} ${scriptPath} ${inputPath} -> ${outputPath}`);

    try {
      const { stdout, stderr } = await execFileAsync(
        pythonPath,
        [scriptPath, inputPath, '-o', outputPath],
        { maxBuffer: 10 * 1024 * 1024 },
      );

      if (stderr && stderr.includes('Error')) {
        this.logger.warn(`watermark_remover warning/error: ${stderr}`);
      }

      this.logger.debug(`watermark_remover completed: ${stdout.trim()}`);
      return existsSync(outputPath);
    } catch (error) {
      this.logger.error(
        `Failed executing watermark_remover: ${(error as Error).message}`,
      );
      return false;
    }
  }
}
