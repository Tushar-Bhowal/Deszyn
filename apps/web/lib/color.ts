import type { BrandColor } from '@/lib/contracts';

export const RAMP_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type RampStep = (typeof RAMP_STEPS)[number];

export interface RampColor {
  step: RampStep;
  hex: string;
  oklch: string;
}

interface Oklch {
  l: number;
  c: number;
  h: number;
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = [...h].map((ch) => ch + ch).join('');
  const n = Number.parseInt(h.slice(0, 6), 16);
  if (h.length < 6 || Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

// OKLab ↔ linear sRGB matrices from Björn Ottosson's reference implementation.
function linearToOklch([r, g, b]: Rgb): Oklch {
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const rad = (h * Math.PI) / 180;
  const A = c * Math.cos(rad);
  const B = c * Math.sin(rad);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -0.0001 && v <= 1.0001);

export function hexToOklch(hex: string): Oklch {
  return linearToOklch(hexToRgb(hex).map(toLinear) as Rgb);
}

/** Converts to hex, lowering chroma (keeping lightness + hue) until the colour fits sRGB. */
export function oklchToHex(color: Oklch): string {
  let lo = 0;
  let hi = color.c;
  let rgb = oklchToLinear(color);
  if (!inGamut(rgb)) {
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear({ ...color, c: mid }))) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinear({ ...color, c: lo });
  }
  return rgbToHex(rgb.map(toGamma) as Rgb);
}

const formatOklch = ({ l, c, h }: Oklch) =>
  `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`;

// Lightness targets roughly track Tailwind's default scale; chroma tapers toward the ends
// because real pigments desaturate near white and black (keeps 50s from glowing, 950s from muddying).
const LIGHTNESS: Record<RampStep, number> = {
  50: 0.975,
  100: 0.945,
  200: 0.89,
  300: 0.815,
  400: 0.72,
  500: 0.635,
  600: 0.555,
  700: 0.475,
  800: 0.4,
  900: 0.33,
  950: 0.25,
};
const CHROMA: Record<RampStep, number> = {
  50: 0.12,
  100: 0.22,
  200: 0.4,
  300: 0.65,
  400: 0.88,
  500: 1,
  600: 1,
  700: 0.9,
  800: 0.78,
  900: 0.65,
  950: 0.5,
};

export function buildRamp(hex: string): RampColor[] {
  const base = hexToOklch(hex);
  return RAMP_STEPS.map((step) => {
    const shade = { l: LIGHTNESS[step], c: base.c * CHROMA[step], h: base.h };
    const out = oklchToHex(shade);
    return { step, hex: out, oklch: formatOklch(hexToOklch(out)) };
  });
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export type ContrastRating = 'AAA' | 'AA' | 'AA Large' | 'Fail';

export function rateContrast(ratio: number): ContrastRating {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

/** The ramp step nearest to `from` that reaches `min` contrast against `bg`. */
export function nearestPassing(
  ramp: RampColor[],
  bg: string,
  from: RampStep,
  min = 4.5,
): RampColor | undefined {
  const start = RAMP_STEPS.indexOf(from);
  return [...ramp]
    .sort(
      (a, b) =>
        Math.abs(RAMP_STEPS.indexOf(a.step) - start) - Math.abs(RAMP_STEPS.indexOf(b.step) - start),
    )
    .find((c) => contrastRatio(c.hex, bg) >= min);
}

/** The ramp step whose lightness is closest to `hex` — where the brand colour sits on its scale. */
export function closestStep(hex: string): RampStep {
  const { l } = hexToOklch(hex);
  return RAMP_STEPS.reduce((best, step) =>
    Math.abs(LIGHTNESS[step] - l) < Math.abs(LIGHTNESS[best] - l) ? step : best,
  );
}

export function readableOn(bg: string): string {
  return contrastRatio('#FFFFFF', bg) >= contrastRatio('#0A0A0B', bg) ? '#FFFFFF' : '#0A0A0B';
}

export const TOKEN_NAMES = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'border',
  'input',
  'ring',
] as const;
export type TokenName = (typeof TOKEN_NAMES)[number];
export type TokenSet = Record<TokenName, string>;

export interface ThemeTokens {
  light: TokenSet;
  dark: TokenSet;
  ramps: { primary: RampColor[]; accent: RampColor[]; neutral: RampColor[] };
}

export function colorOf(colors: BrandColor[], role: BrandColor['role'], fallback: string): string {
  return colors.find((c) => c.role === role)?.hex ?? fallback;
}

/** Semantic light + dark tokens derived from the brand palette via its OKLCH ramps. */
export function buildThemeTokens(colors: BrandColor[]): ThemeTokens {
  const primary = colorOf(colors, 'primary', '#4F7BFF');
  const accent = colorOf(colors, 'accent', '#9CBAFF');
  const surface = colorOf(colors, 'surface', '#131316');
  const ramps = {
    primary: buildRamp(primary),
    accent: buildRamp(accent),
    neutral: buildRamp(colorOf(colors, 'neutral', '#8A8F98')),
  };
  const n = (step: RampStep) => ramps.neutral.find((c) => c.step === step)?.hex ?? '#808080';
  // Dark mode is derived, so it can drift from the brand hex: lift a deep primary to the nearest
  // step that works as link text (4.5:1) on the surface; its button label adapts via readableOn.
  const darkPrimary =
    contrastRatio(primary, surface) >= 4.5
      ? primary
      : (nearestPassing(ramps.primary, surface, closestStep(primary))?.hex ?? primary);

  const light: TokenSet = {
    background: '#FFFFFF',
    foreground: n(950),
    card: '#FFFFFF',
    'card-foreground': n(950),
    popover: '#FFFFFF',
    'popover-foreground': n(950),
    primary,
    'primary-foreground': readableOn(primary),
    secondary: n(100),
    'secondary-foreground': n(900),
    muted: n(100),
    'muted-foreground': n(600),
    accent,
    'accent-foreground': readableOn(accent),
    destructive: '#DC2626',
    border: n(200),
    input: n(200),
    ring: primary,
  };
  const dark: TokenSet = {
    background: surface,
    foreground: n(50),
    card: surface,
    'card-foreground': n(50),
    popover: surface,
    'popover-foreground': n(50),
    primary: darkPrimary,
    'primary-foreground': readableOn(darkPrimary),
    secondary: n(800),
    'secondary-foreground': n(50),
    muted: n(800),
    'muted-foreground': n(400),
    accent,
    'accent-foreground': readableOn(accent),
    destructive: '#EF4444',
    border: n(800),
    input: n(800),
    ring: darkPrimary,
  };
  return { light, dark, ramps };
}

export interface ContrastCheck {
  id: string;
  label: string;
  mode: 'light' | 'dark';
  fg: string;
  bg: string;
  ratio: number;
  rating: ContrastRating;
  pass: boolean;
}

const CHECKS: { id: string; label: string; fg: TokenName; bg: TokenName }[] = [
  { id: 'body', label: 'Body text', fg: 'foreground', bg: 'background' },
  { id: 'muted', label: 'Secondary text', fg: 'muted-foreground', bg: 'background' },
  { id: 'button', label: 'Button label', fg: 'primary-foreground', bg: 'primary' },
  { id: 'link', label: 'Links on background', fg: 'primary', bg: 'background' },
];

export function contrastChecks(tokens: ThemeTokens): ContrastCheck[] {
  return (['light', 'dark'] as const).flatMap((mode) =>
    CHECKS.map((check) => {
      const fg = tokens[mode][check.fg];
      const bg = tokens[mode][check.bg];
      const ratio = contrastRatio(fg, bg);
      return {
        id: `${mode}-${check.id}`,
        label: check.label,
        mode,
        fg,
        bg,
        ratio,
        rating: rateContrast(ratio),
        pass: ratio >= 4.5,
      };
    }),
  );
}
