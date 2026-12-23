import { Injectable } from '@nestjs/common';
import type { StatsQuery } from './stats.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { computeStats } from './compute-stats.js';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: string, query: StatsQuery) {
    const where: Prisma.TradeWhereInput = {
      status: 'CLOSED',
      userId,
      symbol: query.symbol,
      closedAt: { gte: query.from, lt: query.to },
    };

    const [all, wins, losses, bySymbol] = await Promise.all([
      this.prisma.trade.count({ where }),
      this.prisma.trade.aggregate({
        where: { ...where, pnl: { gt: 0 } },
        _count: true,
        _sum: { pnl: true },
      }),
      this.prisma.trade.aggregate({
        where: { ...where, pnl: { lt: 0 } },
        _count: true,
        _sum: { pnl: true },
      }),
      this.prisma.trade.groupBy({
        by: ['symbol'],
        where,
        _count: true,
        _sum: { pnl: true },
        orderBy: { _sum: { pnl: 'desc' } },
      }),
    ]);

    const stats = computeStats({
      trades: all,
      wins: wins._count,
      winSum: Number(wins._sum.pnl ?? 0), // a sum is null when there are no rows
      losses: losses._count,
      lossSum: Number(losses._sum.pnl ?? 0),
    });

    return {
      ...stats,
      bySymbol: bySymbol.map((row) => ({
        symbol: row.symbol,
        trades: row._count,
        pnl: Number(row._sum.pnl ?? 0),
      })),
    };
  }
}
