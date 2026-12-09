import { z } from 'zod';

export const createTradeSchema = z.object({
  symbol: z.string().min(1),
  side: z.enum(['long', 'short']),
  entryPrice: z.number().positive(),
  exitPrice: z.number().positive().optional(),
  quantity: z.number().positive(),
  openedAt: z.coerce.date(),
});

export const updateTradeSchema = createTradeSchema.partial();

export const tradeIdSchema = z.uuid();

export type CreateTradeDto = z.infer<typeof createTradeSchema>;
export type UpdateTradeDto = z.infer<typeof updateTradeSchema>;
