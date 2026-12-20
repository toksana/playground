import { HUB_URL } from '@playground/shared/links';
import { BASE_PATH } from '@/lib/basePath';
import { encodeCard } from './codec';
import type { Card } from './schema';

export const cardPath = (card: Card): string => `/c/${encodeCard(card)}`;

// The link carries the whole card, so the server never stores anything.
export const buildCardUrl = (card: Card): string =>
  `${HUB_URL}${BASE_PATH}${cardPath(card)}`;

export const buildShareText = ({ to }: Card): string =>
  `❄️ ${to}, I made you a snow globe. Give it a shake!`;
