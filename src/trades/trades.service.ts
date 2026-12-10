import { Injectable } from '@nestjs/common';
import type { CreateTradeDto, UpdateTradeDto } from './trades.schema.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { create } from 'node:domain';

// Stubs: replace these with Prisma queries in step 2.
@Injectable()
export class TradesService {
  constructor(private readonly prisma: PrismaService) {}
  create(trade: CreateTradeDto) {
    return { message: 'This action adds a new trade', trade };
  }

  findAll() {
    return this.prisma.trade.findMany();
  }

  findOne(id: string) {
    return { message: `This action returns trade ${id}` };
  }

  update(id: string, changes: UpdateTradeDto) {
    return { message: `This action updates trade ${id}`, changes };
  }

  remove(id: string) {
    return { message: `This action removes trade ${id}` };
  }
}
