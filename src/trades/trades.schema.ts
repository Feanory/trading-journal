import { z } from 'zod';
import { TradeSide } from '../generated/prisma/enums.js';

// What a client may send. The server owns id, status, pnl, createdAt and
// updatedAt. No .default() here: .partial() keeps defaults, so PATCH would
// overwrite stored values. The database defaults (status, fees, swap) apply.
export const createTradeSchema = z.object({
  symbol: z.string().trim().toUpperCase().min(1).max(32),
  side: z.enum(TradeSide),

  lots: z.number().positive(),
  contractSize: z.number().positive(),
  entryPrice: z.number().positive(),
  exitPrice: z.number().positive().optional(),
  stopLoss: z.number().positive().optional(),
  takeProfit: z.number().positive().optional(),

  fees: z.number().nonnegative().optional(), // commission
  swap: z.number().optional(), // overnight financing, can be negative

  openedAt: z.coerce.date(),
  closedAt: z.coerce.date().optional(),
  notes: z.string().trim().max(5000).optional(),
});

export const updateTradeSchema = createTradeSchema.partial();

export const tradeIdSchema = z.uuid();

export type CreateTradeDto = z.infer<typeof createTradeSchema>;
export type UpdateTradeDto = z.infer<typeof updateTradeSchema>;
