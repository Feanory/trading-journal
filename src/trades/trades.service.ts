import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateTradeDto, UpdateTradeDto } from './trades.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class TradesService {
  constructor(private readonly prisma: PrismaService) {}
  create(trade: CreateTradeDto) {
    return this.prisma.trade.create({ data: trade });
  }

  findAll() {
    return this.prisma.trade.findMany({ orderBy: { openedAt: 'desc' } });
  }

  async findOne(id: string) {
    const trade = await this.prisma.trade.findUnique({ where: { id } });
    if (!trade) {
      throw new NotFoundException(`trade with id ${id} not found`);
    }
    return trade;
  }

  async update(id: string, changes: UpdateTradeDto) {
    try {
      return await this.prisma.trade.update({
        where: { id },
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

  async remove(id: string) {
    try {
      return await this.prisma.trade.delete({ where: { id } });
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
}
