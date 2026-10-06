'use client';

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react';
import { buildRamp, contrastRatio, nearestPassing, type RampColor } from '@/lib/color';
import { FONT_PAIRINGS, PALETTE_OPTIONS } from '@/lib/mock/brand';

export const DEFAULT_PALETTE = 'signal';
export const DEFAULT_FONT = 'modern';

interface BrandThemeValue {
  paletteId: string;
  primary: string;
  /** Lighter companion colour for two-tone logo symbols. */
  secondary: string;
  /** Logo colours for the dark page: falls back to lighter ramp steps when `primary` is too dark to see. */
  logo: { primary: string; secondary: string };
  ramp: RampColor[];
  /** The ramp step that carries white text at 4.5:1 or better. */
  cta: RampColor;
  fontId: string;
  setPalette: (id: string) => void;
  setCustomColor: (hex: string) => void;
  setFont: (id: string) => void;
  reset: () => void;
}

const BrandThemeContext = createContext<BrandThemeValue | null>(null);

export function useBrandTheme(): BrandThemeValue {
  const value = useContext(BrandThemeContext);
  if (!value) throw new Error('useBrandTheme must be used within BrandThemeProvider');
  return value;
}

/** The studio's palettes, except the landing page leads with Deszyn's own deep blue. */
export const LANDING_PALETTES = PALETTE_OPTIONS.map((p) => ({
  id: p.id,
  label: p.label,
  primary: p.id === 'signal' ? '#0046DC' : p.colors[0].hex,
  secondary: p.colors[1].hex,
}));

const paletteColors = (id: string) =>
  LANDING_PALETTES.find((p) => p.id === id) ?? LANDING_PALETTES[0];

/** Scopes the landing page's brand ramp, button colours and fonts to one subtree. */
export function BrandThemeProvider({ children }: { children: ReactNode }) {
  const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE);
  const [custom, setCustom] = useState<string | null>(null);
  const [fontId, setFontId] = useState(DEFAULT_FONT);

  const value = useMemo<BrandThemeValue>(() => {
    const base = paletteColors(paletteId);
    const primary = custom ?? base.primary;
    const ramp = buildRamp(primary);
    const secondary = custom ? ramp[3].hex : base.secondary;
    // Buttons use the brand colour itself when white text reads on it; otherwise the nearest ramp step that does.
    const cta: RampColor =
      contrastRatio(primary, '#FFFFFF') >= 4.5
        ? { ...ramp[6], hex: primary }
        : (nearestPassing(ramp, '#FFFFFF', 600) ?? ramp[8]);
    const tooDark = contrastRatio(primary, '#0A0A0B') < 3;
    return {
      paletteId: custom ? 'custom' : paletteId,
      primary,
      secondary,
      logo: tooDark ? { primary: ramp[4].hex, secondary: ramp[2].hex } : { primary, secondary },
      ramp,
      cta,
      fontId,
      setPalette: (id) => {
        setCustom(null);
        setPaletteId(id);
      },
      setCustomColor: setCustom,
      setFont: setFontId,
      reset: () => {
        setCustom(null);
        setPaletteId(DEFAULT_PALETTE);
        setFontId(DEFAULT_FONT);
      },
    };
  }, [paletteId, custom, fontId]);

  const style = useMemo(() => {
    const font = FONT_PAIRINGS.find((f) => f.id === fontId) ?? FONT_PAIRINGS[0];
    const vars: Record<string, string> = {
      '--brand-cta': value.cta.hex,
      '--app-font-display': `${font.displayVar}, ui-sans-serif, system-ui, sans-serif`,
      '--app-font-sans': `${font.bodyVar}, ui-sans-serif, system-ui, sans-serif`,
    };
    for (const c of value.ramp) vars[`--brand-${c.step}`] = c.hex;
    return vars as CSSProperties;
  }, [value.ramp, value.cta, fontId]);

  return (
    <BrandThemeContext.Provider value={value}>
      <div data-landing="" className="font-sans" style={style}>
        {children}
      </div>
    </BrandThemeContext.Provider>
  );
}
