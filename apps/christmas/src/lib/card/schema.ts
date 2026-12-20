import { z } from 'zod';
import { HAT_COLORS } from './palette';

export const MAX_TO = 40;
export const MAX_MSG = 120;

// What a card carries. Text is trimmed before the length checks, so the
// limits match what the recipient sees.
export const cardSchema = z.object({
  to: z.string().trim().min(1).max(MAX_TO),
  msg: z.string().trim().max(MAX_MSG),
  hat: z
    .int()
    .min(0)
    .max(HAT_COLORS.length - 1),
});

export type Card = z.infer<typeof cardSchema>;

// The trimmed card, or null when it cannot be sent yet.
export const parseCard = (value: unknown): Card | null => {
  const result = cardSchema.safeParse(value);
  return result.success ? result.data : null;
};
