// Font size (px) at which a line `widthAtOnePx` wide at 1px fills
// `maxWidth`, but never above `maxSize`. Empty text gets 0.
export const fitFontSize = (
  widthAtOnePx: number,
  maxWidth: number,
  maxSize: number,
): number =>
  widthAtOnePx > 0 ? Math.min(maxSize, maxWidth / widthAtOnePx) : 0;
