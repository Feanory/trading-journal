import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { StatsService } from './stats.service.js';

describe('StatsService', () => {
  let service: StatsService;

  const prisma = {
    trade: { count: vi.fn(), aggregate: vi.fn(), groupBy: vi.fn() },
  };
  const userId = '0193b2c4-0000-7f80-9a1b-2c3d4e5f6a7b';

  beforeEach(async () => {
    vi.resetAllMocks();
    prisma.trade.count.mockResolvedValue(0);
    prisma.trade.aggregate.mockResolvedValue({
      _count: 0,
      _sum: { pnl: null },
    });
    prisma.trade.groupBy.mockResolvedValue([]);

    const module = await Test.createTestingModule({
      providers: [StatsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(StatsService);
  });

  it('counts only closed trades of this user, in every query', async () => {
    await service.getSummary(userId, { symbol: 'GER40' });

    const calls = [
      ...prisma.trade.count.mock.calls,
      ...prisma.trade.aggregate.mock.calls,
      ...prisma.trade.groupBy.mock.calls,
    ];
    expect(calls).toHaveLength(4);
    for (const [args] of calls) {
      expect(args.where).toMatchObject({
        userId,
        status: 'CLOSED',
        symbol: 'GER40',
      });
    }
  });

  it('returns zeros when the user has no closed trades', async () => {
    await expect(service.getSummary(userId, {})).resolves.toMatchObject({
      trades: 0,
      totalPnl: 0,
      bySymbol: [],
    });
  });
});
