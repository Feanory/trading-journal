import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TradesService } from './trades.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

// Unit tests: a fake PrismaService replaces the database, so these run in
// milliseconds without Docker. Pattern in each test: arrange, act, assert.
describe('TradesService', () => {
  let service: TradesService;

  const prisma = {
    trade: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  const id = '0193b2c4-5d6e-7f80-9a1b-2c3d4e5f6a7b';
  const userId = '0193b2c4-0000-7f80-9a1b-2c3d4e5f6a7b';
  const notFound = () =>
    new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: 'test',
    });

  beforeEach(async () => {
    vi.resetAllMocks();

    const module = await Test.createTestingModule({
      providers: [TradesService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get(TradesService);
  });

  it('create saves the trade with its owner', async () => {
    const input = {
      symbol: 'GER40',
      side: 'LONG' as const,
      lots: 1,
      contractSize: 1,
      entryPrice: 18000,
      openedAt: new Date('2026-12-10T09:00:00Z'),
    };
    prisma.trade.create.mockResolvedValue({ id, ...input });

    await expect(service.create(userId, input)).resolves.toMatchObject({ id });
    expect(prisma.trade.create).toHaveBeenCalledWith({
      data: { ...input, userId },
    });
  });

  describe('findAll', () => {
    const trades = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ id: `trade-${i + 1}` }));

    it('asks for one extra row, newest first, with only the filters given', async () => {
      prisma.trade.findMany.mockResolvedValue([]);

      await service.findAll({ symbol: 'GER40', limit: 20 });

      expect(prisma.trade.findMany).toHaveBeenCalledWith({
        where: {
          symbol: 'GER40',
          status: undefined,
          openedAt: { gte: undefined, lt: undefined },
        },
        orderBy: [{ openedAt: 'desc' }, { id: 'desc' }],
        take: 21,
      });
    });

    it('returns limit items and a nextCursor when there is another page', async () => {
      prisma.trade.findMany.mockResolvedValue(trades(3));

      const page = await service.findAll({ limit: 2 });

      expect(page.items.map((t) => t.id)).toEqual(['trade-1', 'trade-2']);
      expect(page.nextCursor).toBe('trade-2');
    });

    it('returns no nextCursor on the last page', async () => {
      prisma.trade.findMany.mockResolvedValue(trades(2));

      const page = await service.findAll({ limit: 2 });

      expect(page.items).toHaveLength(2);
      expect(page.nextCursor).toBeUndefined();
    });

    it('starts after the cursor row', async () => {
      prisma.trade.findMany.mockResolvedValue([]);

      await service.findAll({ limit: 2, cursor: id });

      expect(prisma.trade.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ cursor: { id }, skip: 1 }),
      );
    });
  });

  describe('findOne', () => {
    it('returns the trade when it exists', async () => {
      const trade = { id, symbol: 'GER40' };
      prisma.trade.findUnique.mockResolvedValue(trade);

      await expect(service.findOne(id)).resolves.toEqual(trade);
      expect(prisma.trade.findUnique).toHaveBeenCalledWith({ where: { id } });
    });

    it('throws NotFoundException when the trade does not exist', async () => {
      prisma.trade.findUnique.mockResolvedValue(null);

      await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates the trade in one query', async () => {
      prisma.trade.update.mockResolvedValue({ id, notes: 'late entry' });

      await expect(
        service.update(id, { notes: 'late entry' }),
      ).resolves.toMatchObject({ notes: 'late entry' });
      expect(prisma.trade.update).toHaveBeenCalledWith({
        where: { id },
        data: { notes: 'late entry' },
      });
      expect(prisma.trade.findUnique).not.toHaveBeenCalled();
    });

    it('turns P2025 into NotFoundException', async () => {
      prisma.trade.update.mockRejectedValue(notFound());

      await expect(service.update(id, { notes: 'x' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('passes other errors through unchanged', async () => {
      const dbDown = new Error('db down');
      prisma.trade.update.mockRejectedValue(dbDown);

      await expect(service.update(id, { notes: 'x' })).rejects.toBe(dbDown);
    });
  });

  describe('remove', () => {
    it('deletes the trade', async () => {
      prisma.trade.delete.mockResolvedValue({ id });

      await expect(service.remove(id)).resolves.toEqual({ id });
      expect(prisma.trade.delete).toHaveBeenCalledWith({ where: { id } });
    });

    it('turns P2025 into NotFoundException', async () => {
      prisma.trade.delete.mockRejectedValue(notFound());

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
    });

    it('passes other errors through unchanged', async () => {
      const dbDown = new Error('db down');
      prisma.trade.delete.mockRejectedValue(dbDown);

      await expect(service.remove(id)).rejects.toBe(dbDown);
    });
  });
});
