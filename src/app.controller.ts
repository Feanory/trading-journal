import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service.js';
import {
  createTradeSchema,
} from './trades/trades.schemas.dto.js';
import { CreateTradeDto } from './trades/dto/create-trade.dto.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post()
  create(@Body({ schema: createTradeSchema }) body: CreateTradeDto) {

  }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
