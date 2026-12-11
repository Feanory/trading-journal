import { Prisma } from '../generated/prisma/client.js';
import type { TradeSide } from '../generated/prisma/enums.js';

type Amount = Prisma.Decimal | number;

export interface PnlInput {
  side: TradeSide;
  entryPrice: Amount;
  exitPrice: Amount;
  lots: Amount;
  contractSize: Amount;
  fees: Amount;
  swap: Amount;
}

export function calculatePnl(t: PnlInput): Prisma.Decimal {
  const direction = t.side === 'LONG' ? 1 : -1;
  return new Prisma.Decimal(t.exitPrice)
    .minus(t.entryPrice)
    .times(t.lots)
    .times(t.contractSize)
    .times(direction)
    .minus(t.fees)
    .plus(t.swap);
}
