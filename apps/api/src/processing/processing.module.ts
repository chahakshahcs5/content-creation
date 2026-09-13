import { Module } from '@nestjs/common';
import { ProcessingService } from './processing.service';
import { ImageProcessor } from './processors/image.processor';
import { PptxProcessor } from './processors/pptx.processor';
import { ImageOptimizerService } from './services/image-optimizer.service';
import { WatermarkRemoverService } from './services/watermark-remover.service';
import { PptxConverterService } from './services/pptx-converter.service';

@Module({
  providers: [
    ProcessingService,
    ImageProcessor,
    PptxProcessor,
    ImageOptimizerService,
    WatermarkRemoverService,
    PptxConverterService,
  ],
  exports: [ProcessingService, PptxConverterService],
})
export class ProcessingModule {}
