export interface Palette {
  id: string;
  label: string;
  // Every spark starts at `hot`, settles on a colour between `main` and
  // `accent`, and burns out through `ember`.
  hot: string;
  main: string;
  accent: string;
  ember: string;
}

export const PALETTES = [
  {
    id: 'gold',
    label: 'Gold',
    hot: '#fff6e0',
    main: '#ffb347',
    accent: '#ff7a2e',
    ember: '#6b1a08',
  },
  {
    id: 'rose',
    label: 'Rose',
    hot: '#fff0fa',
    main: '#ff5fa8',
    accent: '#a45cff',
    ember: '#3d0a5c',
  },
  {
    id: 'ice',
    label: 'Ice',
    hot: '#f0fbff',
    main: '#4fc3ff',
    accent: '#5ff0c8',
    ember: '#0a2a6b',
  },
] as const satisfies readonly Palette[];

// The palette at `index`, or the first one when there is none.
export const paletteAt = (index: number): Palette =>
  PALETTES.at(index) ?? PALETTES[0];
