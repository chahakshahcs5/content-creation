import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    const checks: Record<string, { status: string; message?: string }> = {};

    // Database check
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'healthy' };
    } catch (error) {
      checks.database = {
        status: 'unhealthy',
        message: (error as Error).message,
      };
    }

    const allHealthy = Object.values(checks).every(
      (c) => c.status === 'healthy',
    );

    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      checks,
    };
  }
}
