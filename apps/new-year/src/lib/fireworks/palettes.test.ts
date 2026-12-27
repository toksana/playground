import { describe, expect, it } from 'vitest';
import { PALETTES, paletteAt } from './palettes';
import type { Palette } from './palettes';

// Relative luminance of a #rrggbb colour, in [0, 1].
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe('PALETTES', () => {
  it.each<Palette>(PALETTES)(
    '$id cools down from white-hot to a dark ember',
    ({ hot, main, accent, ember }) => {
      const [h, m, a, e] = [hot, main, accent, ember].map(luminance);

      expect(h).toBeGreaterThan(0.85);
      expect(Math.max(m, a)).toBeLessThan(h);
      expect(e).toBeLessThan(Math.min(m, a));
      expect(e).toBeLessThan(0.05);
    },
  );

  it('has no repeated ids', () => {
    const ids = PALETTES.map((palette) => palette.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('paletteAt', () => {
  it('returns each palette by its index', () => {
    const found = PALETTES.map((_, i) => paletteAt(i));

    expect(found).toEqual(PALETTES);
  });

  it('falls back to the first palette past the end', () => {
    expect(paletteAt(PALETTES.length)).toBe(PALETTES[0]);
  });
});
