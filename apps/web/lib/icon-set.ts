import type { LookPreset } from '@/lib/contracts';

export interface BrandIcon {
  name: string;
  paths: string[];
}

// Drawn on a 24px grid with 2px padding so stroke weight is the only thing the look changes.
export const BRAND_ICONS: BrandIcon[] = [
  { name: 'Home', paths: ['M3 10.5 12 3l9 7.5', 'M5 9.5V21h14V9.5', 'M10 21v-6h4v6'] },
  { name: 'Search', paths: ['M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z', 'M21 21l-5-5'] },
  { name: 'User', paths: ['M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8Z', 'M4 21a8 8 0 0 1 16 0'] },
  { name: 'Bell', paths: ['M6 16v-5a6 6 0 0 1 12 0v5l2 2H4Z', 'M10 21h4'] },
  { name: 'Mail', paths: ['M3 6h18v12H3Z', 'M3 7l9 6 9-6'] },
  { name: 'Lock', paths: ['M5 11h14v10H5Z', 'M8 11V7a4 4 0 0 1 8 0v4'] },
  { name: 'Calendar', paths: ['M4 5h16v16H4Z', 'M4 10h16', 'M8 3v4', 'M16 3v4'] },
  { name: 'Chart', paths: ['M4 4v16h16', 'M8 16v-4', 'M12 16V8', 'M16 16v-6'] },
  {
    name: 'Heart',
    paths: ['M12 20s-8-4.5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.5 12 20 12 20Z'],
  },
  {
    name: 'Star',
    paths: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z'],
  },
  {
    name: 'Settings',
    paths: [
      'M12 15a3 3 0 1 0 0-6a3 3 0 1 0 0 6Z',
      'M12 2v3',
      'M12 19v3',
      'M2 12h3',
      'M19 12h3',
      'M4.9 4.9 7 7',
      'M17 17l2.1 2.1',
      'M4.9 19.1 7 17',
      'M17 7l2.1-2.1',
    ],
  },
  {
    name: 'Cart',
    paths: [
      'M3 4h2l2.4 11h11L21 8H6.2',
      'M9 20a1 1 0 1 0 0-2a1 1 0 1 0 0 2Z',
      'M18 20a1 1 0 1 0 0-2a1 1 0 1 0 0 2Z',
    ],
  },
];

const strokeAttrs = (look: LookPreset) => {
  const cap = look.iconJoin === 'round' ? 'round' : 'square';
  return { width: look.iconStroke, cap, join: look.iconJoin };
};

export function iconSvg(icon: BrandIcon, look: LookPreset, color: string, size = 24): string {
  const s = strokeAttrs(look);
  const paths = icon.paths.map((d) => `<path d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${s.width}" stroke-linecap="${s.cap}" stroke-linejoin="${s.join}">${paths}</svg>`;
}

export const componentName = (icon: BrandIcon) => `${icon.name}Icon`;

/** A dependency-free React component; `currentColor` lets it inherit the text colour. */
export function iconComponentSource(icon: BrandIcon, look: LookPreset): string {
  const s = strokeAttrs(look);
  const paths = icon.paths.map((d) => `      <path d="${d}" />`).join('\n');
  return `import type { SVGProps } from 'react';

export function ${componentName(icon)}(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={${s.width}}
      strokeLinecap="${s.cap}"
      strokeLinejoin="${s.join}"
      aria-hidden="true"
      {...props}
    >
${paths}
    </svg>
  );
}
`;
}

export function iconIndexSource(): string {
  return BRAND_ICONS.map(
    (icon) => `export { ${componentName(icon)} } from './${componentName(icon)}';`,
  ).join('\n');
}
