import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { TradesService } from './trades.service.js';
import {
  createTradeSchema,
  tradeIdSchema,
  updateTradeSchema,
  type CreateTradeDto,
  type UpdateTradeDto,
} from './trades.schema.js';

@Controller('trades')
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Post()
  create(@Body({ schema: createTradeSchema }) body: CreateTradeDto) {
    return this.tradesService.create(body);
  }

  @Get()
  findAll() {
    return this.tradesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: tradeIdSchema }) id: string) {
    return this.tradesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: tradeIdSchema }) id: string,
    @Body({ schema: updateTradeSchema }) body: UpdateTradeDto,
  ) {
    return this.tradesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', { schema: tradeIdSchema }) id: string) {
    return this.tradesService.remove(id);
  }
}
