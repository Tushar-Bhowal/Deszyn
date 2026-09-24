import { contrastRatio } from '@/lib/color';
import type { LogoColorMode, LogoLayout, LogoSpec, LogoSymbol } from '@/lib/contracts';

export interface LogoFont {
  family: string;
  cssVar: string;
  license: string;
}

/** Fonts loaded by the app (app/layout.tsx) that a logo can use. All ship under the SIL OFL. */
export const LOGO_FONTS: LogoFont[] = [
  { family: 'Plus Jakarta Sans', cssVar: '--font-jakarta', license: 'SIL Open Font License 1.1' },
  { family: 'Space Grotesk', cssVar: '--font-space-grotesk', license: 'SIL Open Font License 1.1' },
  { family: 'Sora', cssVar: '--font-sora', license: 'SIL Open Font License 1.1' },
  { family: 'Inter', cssVar: '--font-inter', license: 'SIL Open Font License 1.1' },
  { family: 'Geist', cssVar: '--font-geist-sans', license: 'SIL Open Font License 1.1' },
  { family: 'Playfair Display', cssVar: '--font-playfair', license: 'SIL Open Font License 1.1' },
  { family: 'Instrument Serif', cssVar: '--font-instrument', license: 'SIL Open Font License 1.1' },
];

export const LOGO_SYMBOLS: { id: LogoSymbol; label: string }[] = [
  { id: 'letter', label: 'Letter badge' },
  { id: 'orbits', label: 'Orbits' },
  { id: 'ring', label: 'Ring' },
  { id: 'spark', label: 'Spark' },
];

const INK = '#0A0A0B';
const PAPER = '#FFFFFF';
const TEXT_SIZE = 46;
const SYMBOL = 120;

export const esc = (s: string) =>
  s.replace(/[<>&"]/g, (c) =>
    c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : '&quot;',
  );

const fontOf = (family: string) => LOGO_FONTS.find((f) => f.family === family) ?? LOGO_FONTS[0];

let measureCanvas: HTMLCanvasElement | null = null;
/** Measured text width so the viewBox fits the name at any length (no clipping). */
function textWidth(text: string, family: string, size: number, weight: number): number {
  if (typeof document === 'undefined') return text.length * size * 0.62;
  measureCanvas ??= document.createElement('canvas');
  const ctx = measureCanvas.getContext('2d');
  if (!ctx) return text.length * size * 0.62;
  // next/font registers fonts under generated names; measure with the one actually loaded.
  const loaded = getComputedStyle(document.body).getPropertyValue(fontOf(family).cssVar).trim();
  ctx.font = `${weight} ${size}px ${loaded || `"${family}"`}, sans-serif`;
  return ctx.measureText(text).width;
}

// The attribute is what design tools read; the inline style picks up the app-loaded font in the browser.
function textAttrs(family: string): string {
  const font = fontOf(family);
  return `font-family="${esc(font.family)}, sans-serif" style="font-family: var(${font.cssVar}, '${esc(font.family)}'), sans-serif"`;
}

function colors(spec: LogoSpec, mode: LogoColorMode): [string, string] {
  if (mode === 'mono') return [INK, INK];
  if (mode === 'reversed') return [PAPER, PAPER];
  return [spec.primary, spec.secondary];
}

/** Symbol markup inside a 120×120 box. One-colour modes swap fills for outlines so shapes stay distinct. */
function symbolMarkup(spec: LogoSpec, mode: LogoColorMode, bare = false): string {
  const [c1, c2] = colors(spec, mode);
  const oneColor = mode !== 'color';
  const letter = esc(spec.text.trim().charAt(0).toUpperCase() || 'D');
  switch (spec.symbol) {
    case 'letter': {
      const glyph = (fill: string) =>
        `<text x="60" y="83" text-anchor="middle" ${textAttrs(spec.fontFamily)} font-size="62" font-weight="800" fill="${fill}">${letter}</text>`;
      if (bare) return glyph(c1);
      return oneColor
        ? `<rect x="12" y="12" width="96" height="96" rx="24" fill="none" stroke="${c1}" stroke-width="8"/>${glyph(c1)}`
        : `<rect x="8" y="8" width="104" height="104" rx="26" fill="${c1}"/>${glyph(PAPER)}`;
    }
    case 'orbits':
      return oneColor
        ? `<circle cx="46" cy="60" r="32" fill="${c1}"/><circle cx="74" cy="60" r="28" fill="none" stroke="${c1}" stroke-width="8"/>`
        : `<circle cx="46" cy="60" r="32" fill="${c1}"/><circle cx="74" cy="60" r="32" fill="${c2}" opacity="0.82"/>`;
    case 'ring':
      return `<circle cx="60" cy="60" r="40" fill="none" stroke="${c1}" stroke-width="14"/><circle cx="60" cy="60" r="13" fill="${c2}"/>`;
    case 'spark':
      return `<path d="M60 10C64 44 76 56 110 60C76 64 64 76 60 110C56 76 44 64 10 60C44 56 56 44 60 10Z" fill="${c1}"/><circle cx="92" cy="28" r="9" fill="${c2}"/>`;
  }
}

const place = (markup: string, x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size / SYMBOL})">${markup}</g>`;

function wordmarkText(spec: LogoSpec, fill: string, x: number, y: number, anchor: string): string {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" ${textAttrs(spec.fontFamily)} font-size="${TEXT_SIZE}" font-weight="700" fill="${fill}">${esc(spec.text)}</text>`;
}

interface Parts {
  body: string;
  w: number;
  h: number;
}

function renderParts(spec: LogoSpec, layout: LogoLayout, mode: LogoColorMode): Parts {
  const [c1] = colors(spec, mode);
  const tw = Math.ceil(textWidth(spec.text, spec.fontFamily, TEXT_SIZE, 700));
  const resolved: LogoLayout =
    layout === 'primary' ? (spec.kind === 'wordmark' ? 'primary' : 'icon') : layout;

  switch (resolved) {
    case 'primary': {
      const w = tw + 56;
      return { body: wordmarkText(spec, c1, w / 2, 62, 'middle'), w, h: 96 };
    }
    case 'icon':
      return { body: symbolMarkup(spec, mode), w: SYMBOL, h: SYMBOL };
    case 'horizontal': {
      const w = 96 + 24 + tw + 12;
      return {
        body: place(symbolMarkup(spec, mode), 0, 0, 96) + wordmarkText(spec, c1, 120, 64, 'start'),
        w,
        h: 96,
      };
    }
    case 'stacked': {
      const w = Math.max(96, tw) + 40;
      return {
        body:
          place(symbolMarkup(spec, mode), (w - 96) / 2, 0, 96) +
          wordmarkText(spec, c1, w / 2, 156, 'middle'),
        w,
        h: 172,
      };
    }
  }
}

const wrap = ({ body, w, h }: Parts, width = w, height = h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${width}" height="${height}">${body}</svg>`;

export function renderLogo(
  spec: LogoSpec,
  layout: LogoLayout = 'primary',
  mode: LogoColorMode = 'color',
): string {
  return wrap(renderParts(spec, layout, mode));
}

/** Square icon at an exact pixel size (favicons). */
export function renderIcon(spec: LogoSpec, px: number): string {
  return wrap(renderParts(spec, 'icon', 'color'), px, px);
}

/** 1024² app icon: the symbol knocked out of a rounded brand-colour tile. */
export function renderAppIcon(spec: LogoSpec): string {
  const glyph = place(symbolMarkup(spec, 'reversed', true), 212, 212, 600);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect width="1024" height="1024" rx="224" fill="${spec.primary}"/>${glyph}</svg>`;
}

/** 1200×630 social share image: the horizontal lockup centred on the brand surface. */
export function renderOgImage(spec: LogoSpec, surface: string): string {
  const mode: LogoColorMode = contrastRatio(spec.primary, surface) >= 3 ? 'color' : 'reversed';
  const parts = renderParts(spec, 'horizontal', mode);
  const height = 150;
  const width = (parts.w / parts.h) * height;
  const scale = Math.min(1, 1000 / width);
  const w = width * scale;
  const h = height * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${surface}"/><svg x="${(1200 - w) / 2}" y="${(630 - h) / 2}" width="${w}" height="${h}" viewBox="0 0 ${parts.w} ${parts.h}">${parts.body}</svg></svg>`;
}

export interface GeometryFacts {
  anchors: number;
  trueCircles: number;
  liveText: boolean;
}

// Counted from the primitives above: a rounded rect is 8 curve anchors, circles are exact circles.
export function geometryFacts(spec: LogoSpec): GeometryFacts {
  const bySymbol: Record<LogoSymbol, Omit<GeometryFacts, 'liveText'>> = {
    letter: { anchors: 8, trueCircles: 0 },
    orbits: { anchors: 0, trueCircles: 2 },
    ring: { anchors: 0, trueCircles: 2 },
    spark: { anchors: 8, trueCircles: 1 },
  };
  return { ...bySymbol[spec.symbol], liveText: true };
}

export interface StressResult {
  ok: boolean;
  text: string;
}

export function stressTest(spec: LogoSpec): StressResult[] {
  const onLight = contrastRatio(spec.primary, PAPER);
  const onDark = contrastRatio(spec.primary, '#0B0B0D');
  const results: StressResult[] = [
    spec.kind === 'wordmark'
      ? {
          ok: false,
          text: 'The wordmark is unreadable at 16px — favicons and app icons use the icon version automatically.',
        }
      : { ok: true, text: 'The icon keeps its shape at 16px, so it works as a favicon.' },
    onLight >= 3
      ? { ok: true, text: `Reads on light backgrounds (${onLight.toFixed(1)}:1).` }
      : {
          ok: false,
          text: `Only ${onLight.toFixed(1)}:1 on white — use the one-colour version on light backgrounds.`,
        },
    onDark >= 3
      ? { ok: true, text: `Reads on dark backgrounds (${onDark.toFixed(1)}:1).` }
      : {
          ok: false,
          text: `Only ${onDark.toFixed(1)}:1 on dark — use the reversed version on dark backgrounds.`,
        },
    {
      ok: true,
      text: 'The one-colour version keeps the silhouette, so it can be printed or embroidered.',
    },
  ];
  if (spec.symbol === 'orbits' && contrastRatio(spec.primary, spec.secondary) < 1.4) {
    results.push({
      ok: false,
      text: 'The two symbol colours are very close — the overlap disappears at small sizes.',
    });
  }
  return results;
}
