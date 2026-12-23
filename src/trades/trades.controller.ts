import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { TradesService } from './trades.service.js';
import {
  createTradeSchema,
  tradeIdSchema,
  updateTradeSchema,
  type CreateTradeDto,
  type UpdateTradeDto,
  type CloseTradeDto,
  type ListTradesQuery,
  closeTradeSchema,
  listTradesSchema,
} from './trades.schema.js';
import { CurrentUser } from '@nestjs/authentication';
import { type AuthUser } from '../auth/auth.types.js';

@Controller('trades')
export class TradesController {
  constructor(private readonly tradesService: TradesService) {}

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: createTradeSchema }) body: CreateTradeDto,
  ) {
    return this.tradesService.create(user.id, body);
  }

  @Post(':id/close')
  close(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: tradeIdSchema }) id: string,
    @Body({ schema: closeTradeSchema }) body: CloseTradeDto,
  ) {
    return this.tradesService.closeTrade(user.id, id, body);
  }

  @Get()
  findAll(
    @CurrentUser() user: AuthUser,
    @Query({ schema: listTradesSchema }) query: ListTradesQuery,
  ) {
    return this.tradesService.findAll(user.id, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: tradeIdSchema }) id: string,
  ) {
    return this.tradesService.findOne(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: tradeIdSchema }) id: string,
    @Body({ schema: updateTradeSchema }) body: UpdateTradeDto,
  ) {
    return this.tradesService.update(user.id, id, body);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('id', { schema: tradeIdSchema }) id: string,
  ) {
    return this.tradesService.remove(user.id, id);
  }
}
