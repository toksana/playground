// Hats a card can give Santa. A card stores the index, so this order is
// part of every shared link: append new colours, never reorder.
export const HAT_COLORS = [
  '#c8102e', // classic red
  '#1f6b3a', // pine green
  '#2347a8', // royal blue
  '#d9a21b', // gold
  '#7a2f6e', // plum
] as const;

export const DEFAULT_HAT_INDEX = 0;
export const DEFAULT_HAT_COLOR = HAT_COLORS[DEFAULT_HAT_INDEX];

// An index from outside the palette gets the classic red.
export const hatColorOf = (index: number): string =>
  HAT_COLORS[index] ?? DEFAULT_HAT_COLOR;
