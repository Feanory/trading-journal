import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TradesModule } from './trades/trades.module.js';
import { StatsModule } from './stats/stats.module.js';

@Module({
  imports: [TradesModule, StatsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
