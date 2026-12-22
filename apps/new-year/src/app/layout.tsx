import type { CSSProperties } from 'react';
import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { AnalyticsProvider } from '@playground/shared/AnalyticsProvider';
import { HUB_URL } from '@playground/shared/links';
import { Overlay } from '@playground/shared/Overlay';
import { BASE_PATH } from '@/lib/basePath';
import { NIGHT_SKY } from '@/lib/theme';
import '@playground/shared/tokens.css';
import '@playground/shared/overlay.css';
import '@playground/shared/analytics.css';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const TITLE = 'Sparkwish';
const DESCRIPTION = 'Draw a wish and launch it as a firework.';

export const metadata: Metadata = {
  metadataBase: new URL(HUB_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: BASE_PATH,
    siteName: 'playground',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: NIGHT_SKY,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="flex min-h-full flex-col"
        style={{ '--accent': 'var(--pg-violet)' } as CSSProperties}
      >
        {children}
        <Overlay />
        <AnalyticsProvider appName="Sparkwish" />
      </body>
    </html>
  );
}
