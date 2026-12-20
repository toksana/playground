import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Experience } from '@/components/Experience';
import { BASE_PATH } from '@/lib/basePath';
import { CARD_IMAGE_SIZE } from '@/lib/card/cardImageResponse';
import { decodeCard, encodeCard } from '@/lib/card/codec';
import { SAMPLE_CARD } from '@/lib/card/sampleCard';

// Card links arrive from outside the app, so this page is never a navigation target worth
// validating as instant. The sample card is prerendered, real ones render on demand.
export const instant = false;

const FALLBACK_DESCRIPTION = 'Shake the globe and let it snow.';

export const generateStaticParams = () => [{ code: encodeCard(SAMPLE_CARD) }];

// A bad link renders the not-found UI (with noindex); only hand-made URLs get there.
const resolveCard = async (params: PageProps<'/c/[code]'>['params']) => {
  const { code } = await params;
  const card = decodeCard(code);
  if (card === null) notFound();
  return { code, card };
};

export async function generateMetadata({
  params,
}: PageProps<'/c/[code]'>): Promise<Metadata> {
  const { code, card } = await resolveCard(params);
  const title = `A snow globe for ${card.to}`;
  const description = card.msg.length > 0 ? card.msg : FALLBACK_DESCRIPTION;
  const images = [
    { url: `${BASE_PATH}/c/${code}/og`, ...CARD_IMAGE_SIZE, alt: title },
  ];

  return {
    title,
    description,
    openGraph: { title, description, url: `${BASE_PATH}/c/${code}`, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function CardPage({ params }: PageProps<'/c/[code]'>) {
  const { card } = await resolveCard(params);
  return <Experience card={card} />;
}
