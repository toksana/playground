import { encodeCard } from '@/lib/card/codec';
import { cardImageResponse } from '@/lib/card/cardImageResponse';
import { SAMPLE_CARD } from '@/lib/card/sampleCard';

export const generateStaticParams = () => [{ code: encodeCard(SAMPLE_CARD) }];

// Served at /christmas/c/<code>/og. A plain route instead of the opengraph-image file
// convention, because that one drops the basePath from the URL it puts in the meta tags.
export function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
): Promise<Response> {
  return cardImageResponse(params);
}
