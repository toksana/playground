import { NIGHT_SKY } from '@/lib/theme';
import { GlobeGlyph } from './GlobeGlyph';
import { hatColorOf } from './palette';
import type { Card } from './schema';

const FROST = '#7dd3fc';
const TEXT = '#eef4ff';
const FOOTER = 'Snow Globe · playground.oksana.dev/christmas';

// Long names get a smaller font so they stay on one or two lines.
const nameSizeFor = (name: string): number => (name.length <= 16 ? 84 : 60);

// 1200x630 social card. Only flexbox and inline styles: this is rendered by `next/og` (Satori).
export const CardImage = ({ to, msg, hat }: Card) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      width: '100%',
      height: '100%',
      padding: '0 72px',
      background: `radial-gradient(circle at 25% 50%, rgba(125, 211, 252, 0.18) 0%, rgba(125, 211, 252, 0) 55%)`,
      backgroundColor: NIGHT_SKY,
      color: TEXT,
    }}
  >
    <div style={{ display: 'flex', width: 460 }}>
      <GlobeGlyph hatColor={hatColorOf(hat)} width={460} />
    </div>
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        marginLeft: 48,
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 24,
          letterSpacing: 4,
          textTransform: 'uppercase',
          color: FROST,
        }}
      >
        A snow globe for
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 12,
          fontSize: nameSizeFor(to),
          fontWeight: 700,
          lineHeight: 1.1,
        }}
      >
        {to}
      </div>
      {msg.length > 0 && (
        <div
          style={{
            display: 'flex',
            marginTop: 28,
            fontSize: 34,
            lineHeight: 1.3,
          }}
        >
          {msg}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          marginTop: 40,
          fontSize: 24,
          color: 'rgba(238, 244, 255, 0.55)',
        }}
      >
        {FOOTER}
      </div>
    </div>
  </div>
);
