import { Injectable } from '@nestjs/common';
import { StatsQuery } from './stats.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}
  getSummary(query: StatsQuery) {
    const where: Prisma.TradeWhereInput = {
      status: 'CLOSED',
      symbol: query.symbol,
      closedAt: { gte: query.from, lt: query.to },
    };

    return this.prisma.trade.aggregate({
      where,
      _count: true,
      _sum: { pnl: true },
    });
  }
}
