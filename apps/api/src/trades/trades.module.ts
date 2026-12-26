import { Module } from '@nestjs/common';
import { TradesService } from './trades.service.js';
import { TradesController } from './trades.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  controllers: [TradesController],
  providers: [TradesService],
  imports: [PrismaModule],
})
export class TradesModule {}
