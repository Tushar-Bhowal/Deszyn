import type { LogoSpec } from '@/lib/contracts';

export interface DemoBrand {
  category: string;
  spec: LogoSpec;
  fonts: [display: string, body: string];
}

export const HERO_BRAND: DemoBrand = {
  category: 'AI notes for developers',
  spec: {
    kind: 'wordmark',
    text: 'Inkline',
    symbol: 'spark',
    fontFamily: 'Space Grotesk',
    primary: '#4F7BFF',
    secondary: '#9CBAFF',
  },
  fonts: ['Space Grotesk', 'Inter'],
};

const brand = (
  text: string,
  category: string,
  symbol: LogoSpec['symbol'],
  fontFamily: string,
  primary: string,
  secondary: string,
  body: string,
): DemoBrand => ({
  category,
  spec: { kind: 'wordmark', text, symbol, fontFamily, primary, secondary },
  fonts: [fontFamily, body],
});

// Made-up names, shown on the page as example outputs.
export const SHOWCASE_BRANDS: DemoBrand[] = [
  HERO_BRAND,
  brand('Quarrel', 'Code review bot', 'ring', 'Sora', '#10B981', '#6EE7B7', 'Inter'),
  brand('Fernwood', 'Outdoor gear', 'orbits', 'Playfair Display', '#FF6B4A', '#FFB088', 'Inter'),
  brand(
    'Tidewell',
    'Sleep & wellness',
    'orbits',
    'Plus Jakarta Sans',
    '#7C5CFF',
    '#C4B5FD',
    'Geist',
  ),
  brand('Kilnworks', 'Ceramics studio', 'letter', 'Instrument Serif', '#F59E0B', '#FCD34D', 'Sora'),
  brand('Vantlo', 'Deploy previews', 'spark', 'Inter', '#06B6D4', '#67E8F9', 'Geist'),
  brand('Lumora', 'Skincare', 'ring', 'Sora', '#EC4899', '#F9A8D4', 'Inter'),
  brand('Basalt', 'Edge database', 'letter', 'Geist', '#84CC16', '#BEF264', 'Geist'),
];
