import { ImageResponse } from 'next/og';
import { CardImage } from './CardImage';
import { decodeCard } from './codec';

export const CARD_IMAGE_SIZE = { width: 1200, height: 630 } as const;

// A card code never changes what it renders, so the image can be cached for good.
const IMMUTABLE = 'public, max-age=31536000, s-maxage=31536000, immutable';

// A bad code gets a plain 404.
export const cardImageResponse = async (
  params: Promise<{ code: string }>,
): Promise<Response> => {
  const { code } = await params;
  const card = decodeCard(code);
  if (card === null) return new Response('Not found', { status: 404 });

  return new ImageResponse(<CardImage {...card} />, {
    ...CARD_IMAGE_SIZE,
    headers: { 'Cache-Control': IMMUTABLE },
  });
};
