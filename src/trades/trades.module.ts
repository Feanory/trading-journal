import { Module } from '@nestjs/common';
import { TradesService } from './trades.service.js';
import { TradesController } from './trades.controller.js';

@Module({
  controllers: [TradesController],
  providers: [TradesService],
})
export class TradesModule {}
