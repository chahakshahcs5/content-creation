import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { promises as fs, existsSync, statSync } from 'fs';
import { join, basename, isAbsolute, resolve } from 'path';

const execFileAsync = promisify(execFile);

/**
 * PPTX Converter Service
 *
 * Converts PPTX files to individual slide images using:
 * 1. LibreOffice Headless: PPTX → PDF
 * 2. PyMuPDF Script (pdf_to_images.py): PDF → individual PNG images per slide
 * 3. Fallback: pdf2pic (if GraphicsMagick is installed)
 */
@Injectable()
export class PptxConverterService {
  private readonly logger = new Logger(PptxConverterService.name);
  private readonly libreOfficePath: string;

  constructor(private readonly configService: ConfigService) {
    this.libreOfficePath = this.configService.get<string>(
      'LIBREOFFICE_PATH',
      'soffice',
    );
  }

  /**
   * Resolve Python path safely across environments (handles directories gracefully).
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
                return candidate;
              }
            }
          } else {
            return envPath;
          }
        } catch {
          // Fall through
        }
      } else {
        return envPath;
      }
    }

    return 'python3';
  }

  /**
   * Resolve path to pdf_to_images.py script robustly across environments.
   */
  private getScriptPath(): string {
    const cwd = process.cwd();
    const candidatePaths = [
      join(cwd, 'scripts/pdf_to_images.py'),
      join(cwd, 'apps/api/scripts/pdf_to_images.py'),
      resolve(__dirname, '../../../scripts/pdf_to_images.py'),
      resolve(__dirname, '../../../../scripts/pdf_to_images.py'),
      resolve(__dirname, '../../scripts/pdf_to_images.py'),
    ];

    for (const candidate of candidatePaths) {
      if (existsSync(candidate) && !statSync(candidate).isDirectory()) {
        return candidate;
      }
    }

    return candidatePaths[0];
  }

  /**
   * Convert a PPTX file to individual PNG slide images.
   *
   * Flow: PPTX → PDF (LibreOffice) → PNGs (pdf_to_images.py / pdf2pic)
   *
   * @param pptxPath - Absolute path to the PPTX file
   * @param outputDir - Directory to write slide images to
   * @returns Array of paths to generated slide images
   */
  async convertToImages(
    pptxPath: string,
    outputDir: string,
  ): Promise<string[]> {
    this.logger.log(`Converting PPTX to images: ${pptxPath}`);

    // Ensure output directory exists
    await fs.mkdir(outputDir, { recursive: true });

    // Step 1: Convert PPTX to PDF using LibreOffice Headless
    const pdfPath = await this.convertToPdf(pptxPath, outputDir);

    // Step 2: Convert PDF pages to individual PNG images
    const slideImages = await this.convertPdfToImages(pdfPath, outputDir);

    // Clean up intermediate PDF
    try {
      await fs.unlink(pdfPath);
    } catch {
      // Non-critical cleanup
    }

    this.logger.log(`Converted ${slideImages.length} slides from PPTX`);
    return slideImages;
  }

  /**
   * Convert PPTX to PDF using LibreOffice in headless mode
   */
  private async convertToPdf(
    pptxPath: string,
    outputDir: string,
  ): Promise<string> {
    this.logger.debug(`Converting PPTX to PDF via LibreOffice`);

    try {
      await execFileAsync(this.libreOfficePath, [
        '--headless',
        '--convert-to',
        'pdf',
        '--outdir',
        outputDir,
        pptxPath,
      ]);

      const pptxBasename = basename(pptxPath, '.pptx');
      const pdfPath = join(outputDir, `${pptxBasename}.pdf`);

      // Verify PDF was created
      await fs.access(pdfPath);
      this.logger.debug(`PDF created: ${pdfPath}`);

      return pdfPath;
    } catch (error) {
      this.logger.error(`LibreOffice conversion failed: ${(error as Error).message}`);
      throw new Error(
        `PPTX to PDF conversion failed. Ensure LibreOffice is installed. Error: ${(error as Error).message}`,
      );
    }
  }

  /**
   * Convert each page of a PDF to an individual PNG image.
   * Uses pdf_to_images.py (PyMuPDF) as primary engine (no GraphicsMagick dependency).
   * Falls back to pdf2pic if PyMuPDF fails.
   */
  private async convertPdfToImages(
    pdfPath: string,
    outputDir: string,
  ): Promise<string[]> {
    this.logger.debug(`Converting PDF to individual slide images via pdf_to_images.py`);

    // Primary Strategy: pdf_to_images.py (PyMuPDF)
    try {
      const pythonPath = this.getPythonPath();
      const scriptPath = this.getScriptPath();

      if (!existsSync(scriptPath)) {
        throw new Error(`pdf_to_images.py script not found at ${scriptPath}`);
      }

      await execFileAsync(pythonPath, [scriptPath, pdfPath, outputDir, '300']);

      // Collect and sort generated slide images
      const files = await fs.readdir(outputDir);
      const slidePaths = files
        .filter((f) => f.startsWith('slide_') && f.endsWith('.png'))
        .sort((a, b) => {
          const numA = parseInt(a.replace('slide_', '').replace('.png', ''), 10);
          const numB = parseInt(b.replace('slide_', '').replace('.png', ''), 10);
          return numA - numB;
        })
        .map((f) => join(outputDir, f));

      if (slidePaths.length > 0) {
        this.logger.debug(`pdf_to_images.py converted PDF to ${slidePaths.length} PNG slide images`);
        return slidePaths;
      }
    } catch (pymupdfError) {
      this.logger.warn(
        `pdf_to_images.py conversion failed (${(pymupdfError as Error).message}), attempting pdf2pic fallback...`,
      );
    }

    // Fallback Strategy: pdf2pic (requires GraphicsMagick / ImageMagick)
    try {
      const { fromPath } = await import('pdf2pic');

      const converter = fromPath(pdfPath, {
        density: 300,
        saveFilename: 'slide',
        savePath: outputDir,
        format: 'png',
        width: 1920,
        height: 1080,
      });

      const results = await converter.bulk(-1, { responseType: 'image' });
      const slidePaths: string[] = [];

      for (const result of results) {
        if (result.path) {
          slidePaths.push(result.path);
          this.logger.debug(`Slide generated via pdf2pic: ${result.path}`);
        }
      }

      if (slidePaths.length > 0) {
        return slidePaths;
      }

      throw new Error('No slides were generated from the PDF');
    } catch (error) {
      this.logger.error(`PDF to images conversion failed: ${(error as Error).message}`);
      throw new Error(
        `PDF to images conversion failed. Ensure pdf_to_images.py (PyMuPDF) or GraphicsMagick/ImageMagick is available. Error: ${(error as Error).message}`,
      );
    }
  }

  /**
   * Count the number of slides in a PPTX file.
   */
  async countSlides(pptxPath: string): Promise<number> {
    try {
      const tmpDir = join(
        this.configService.get<string>('STORAGE_LOCAL_PATH', './uploads'),
        'tmp',
        `count_${Date.now()}`,
      );
      await fs.mkdir(tmpDir, { recursive: true });

      const pdfPath = await this.convertToPdf(pptxPath, tmpDir);
      const pythonPath = this.getPythonPath();
      const scriptPath = this.getScriptPath();

      const { stdout } = await execFileAsync(pythonPath, [scriptPath, pdfPath, '--count']);
      const pageCount = parseInt(stdout.trim(), 10) || 1;

      // Clean up
      await fs.rm(tmpDir, { recursive: true, force: true });

      return pageCount;
    } catch {
      return 0;
    }
  }
}
