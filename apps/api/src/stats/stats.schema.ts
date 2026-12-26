import { z } from 'zod';

export const statsSchema = z.object({
  symbol: z.string().trim().toUpperCase().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

export type StatsQuery = z.infer<typeof statsSchema>;
