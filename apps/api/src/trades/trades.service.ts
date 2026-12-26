import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CloseTradeDto,
  CreateTradeDto,
  ListTradesQuery,
  UpdateTradeDto,
} from './trades.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { calculatePnl } from './pnl.js';

@Injectable()
export class TradesService {
  constructor(private readonly prisma: PrismaService) {}
  create(userId: string, trade: CreateTradeDto) {
    return this.prisma.trade.create({ data: { ...trade, userId } });
  }

  async findAll(
    userId: string,
    { symbol, status, from, to, limit, cursor }: ListTradesQuery,
  ) {
    const rows = await this.prisma.trade.findMany({
      where: { userId, symbol, status, openedAt: { gte: from, lt: to } },
      orderBy: [{ openedAt: 'desc' }, { id: 'desc' }],
      take: limit + 1, // one extra row tells us if there is a next page
      ...(cursor && { cursor: { id: cursor, userId }, skip: 1 }), // skip the cursor row itself
    });
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, -1) : rows;
    return {
      items,
      nextCursor: hasMore ? items[items.length - 1].id : undefined,
    };
  }

  async findOne(userId: string, id: string) {
    const trade = await this.prisma.trade.findUnique({ where: { id, userId } });
    if (!trade) {
      throw new NotFoundException(`trade with id ${id} not found`);
    }
    return trade;
  }

  async update(userId: string, id: string, changes: UpdateTradeDto) {
    try {
      return await this.prisma.trade.update({
        where: { id, userId },
        data: changes,
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(`Trade ${id} not found`);
      }
      throw e;
    }
  }

  async remove(userId: string, id: string) {
    try {
      return await this.prisma.trade.delete({ where: { id, userId } });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      ) {
        throw new NotFoundException(`Trade ${id} not found`);
      }
      throw e;
    }
  }

  async closeTrade(userId: string, id: string, input: CloseTradeDto) {
    const trade = await this.prisma.trade.findUnique({ where: { id, userId } });
    if (!trade) throw new NotFoundException(`Trade ${id} not found`);
    if (trade.status === 'CLOSED')
      throw new ConflictException(`Trade ${id} is already closed`);
    if (input.closedAt < trade.openedAt)
      throw new BadRequestException('closedAt must be after openedAt');

    const fees = input.fees ?? trade.fees; // sent now wins, else keep stored
    const swap = input.swap ?? trade.swap;
    const pnl = calculatePnl({
      ...trade,
      exitPrice: input.exitPrice,
      fees,
      swap,
    });

    // status: OPEN in the where = check and write in one step (no double close)
    const { count } = await this.prisma.trade.updateMany({
      where: { id, userId, status: 'OPEN' },
      data: { ...input, fees, swap, pnl, status: 'CLOSED' },
    });
    if (count === 0)
      throw new ConflictException(`Trade ${id} is already closed`);
    return this.prisma.trade.findUniqueOrThrow({ where: { id, userId } });
  }
}
