// Flat snow globe for the social card: plain SVG, no three (Satori renders it).
const VIEW = 400;
const CENTER = 190;
const GLASS_R = 160;
const SNOW_DOTS = [
  [120, 90],
  [170, 70],
  [230, 95],
  [270, 140],
  [95, 150],
  [150, 135],
  [215, 160],
  [285, 200],
  [80, 210],
  [130, 190],
  [250, 240],
  [110, 255],
  [300, 260],
  [195, 110],
] as const;
const SUIT = '#b3122a';
const FUR = '#f4f1ea';
const SKIN = '#f2c4a0';
const WOOD = '#4a2414';
const GOLD = '#e0b040';

interface GlobeGlyphProps {
  hatColor: string;
  width: number;
}

// Called, not rendered as <Santa />: Satori allows only intrinsic elements inside <svg>.
const santaShapes = (hatColor: string) => (
  <g>
    <path d="M160 300 Q190 215 220 300 Z" fill={SUIT} />
    <rect x="160" y="282" width="60" height="10" fill={FUR} />
    <circle cx="190" cy="222" r="22" fill={SKIN} />
    <path d="M170 228 Q190 268 210 228 Z" fill={FUR} />
    <path d="M166 210 L214 210 L196 162 Z" fill={hatColor} />
    <rect x="164" y="204" width="52" height="10" rx="5" fill={FUR} />
    <circle cx="196" cy="160" r="7" fill={FUR} />
  </g>
);

export const GlobeGlyph = ({ hatColor, width }: GlobeGlyphProps) => (
  <svg width={width} height={width} viewBox={`0 0 ${VIEW} ${VIEW}`}>
    <defs>
      <radialGradient id="glass" cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#1b2a44" />
        <stop offset="100%" stopColor="#070c16" />
      </radialGradient>
    </defs>
    <circle cx={CENTER} cy={CENTER} r={GLASS_R} fill="url(#glass)" />
    <ellipse cx={CENTER} cy="300" rx="140" ry="26" fill="#eef4ff" />
    {santaShapes(hatColor)}
    {SNOW_DOTS.map(([x, y]) => (
      <circle
        key={`${x}-${y}`}
        cx={x}
        cy={y}
        r="4"
        fill="#ffffff"
        opacity="0.85"
      />
    ))}
    <circle
      cx={CENTER}
      cy={CENTER}
      r={GLASS_R}
      fill="none"
      stroke="#cfe3ff"
      strokeOpacity="0.5"
      strokeWidth="4"
    />
    <path d="M70 318 L310 318 L340 390 L40 390 Z" fill={WOOD} />
    <rect x="150" y="340" width="80" height="24" rx="4" fill={GOLD} />
  </svg>
);
