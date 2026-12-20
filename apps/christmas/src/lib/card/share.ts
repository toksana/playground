export type ShareMode = 'share' | 'clipboard';

// The parts of `navigator` sharing needs, so tests can pass a fake.
export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>;
  clipboard?: Pick<Clipboard, 'writeText'>;
}

const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError';

// The OS share sheet where there is one (phones, Safari), otherwise the
// clipboard. Closing the share sheet is not an error.
export const shareCard = async (
  url: string,
  text: string,
  nav: ShareNavigator = navigator,
): Promise<ShareMode> => {
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ text, url });
    } catch (error) {
      if (!isAbort(error)) throw error;
    }
    return 'share';
  }

  if (nav.clipboard === undefined) throw new Error('Nothing to share with');
  await nav.clipboard.writeText(url);
  return 'clipboard';
};
