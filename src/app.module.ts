import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TradesModule } from './trades/trades.module.js';

@Module({
  imports: [TradesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
