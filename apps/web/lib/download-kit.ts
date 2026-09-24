import { strToU8, zipSync } from 'fflate';

import { colorOf } from '@/lib/color';
import type { BrandKit } from '@/lib/contracts';
import { type RasterType, rasterizeSvg, triggerDownload } from '@/lib/export-svg';
import { BRAND_ICONS, componentName, iconComponentSource, iconIndexSource } from '@/lib/icon-set';
import { renderAppIcon, renderIcon, renderLogo, renderOgImage } from '@/lib/logo';
import { lookOf } from '@/lib/mock/brand';
import { buildPlainCss, buildShadcnTheme } from '@/lib/theme-export';

export type ThemeFormat = 'shadcn' | 'plain';

export type KitGroup = 'Logo' | 'Favicon & app icon' | 'Social' | 'Theme' | 'Icons' | 'Docs';

export interface KitEntry {
  path: string;
  group: KitGroup;
  note: string;
  build: () => Uint8Array | Promise<Uint8Array>;
}

function slugify(name: string | undefined): string {
  const slug = (name ?? 'brand')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'brand';
}

const text = (s: string) => () => strToU8(s);
const raster = (svg: string, type: RasterType, scale: number) => async () =>
  new Uint8Array(await (await rasterizeSvg(svg, type, scale)).arrayBuffer());

/** Every file the kit will contain — the dialog lists these before anything is downloaded. */
export function kitEntries(kit: BrandKit, format: ThemeFormat): KitEntry[] {
  const entries: KitEntry[] = [];
  const spec = kit.logo?.spec;

  if (spec) {
    const primary = renderLogo(spec);
    entries.push(
      { path: 'logo/logo.svg', group: 'Logo', note: 'Primary logo, vector', build: text(primary) },
      {
        path: 'logo/logo.png',
        group: 'Logo',
        note: 'Primary logo, 3× PNG',
        build: raster(primary, 'image/png', 3),
      },
      {
        path: 'logo/logo.jpg',
        group: 'Logo',
        note: 'Primary logo, 3× JPG on white',
        build: raster(primary, 'image/jpeg', 3),
      },
      {
        path: 'logo/icon.svg',
        group: 'Logo',
        note: 'Icon only',
        build: text(renderLogo(spec, 'icon')),
      },
      {
        path: 'logo/horizontal.svg',
        group: 'Logo',
        note: 'Icon + name, side by side',
        build: text(renderLogo(spec, 'horizontal')),
      },
      {
        path: 'logo/stacked.svg',
        group: 'Logo',
        note: 'Icon above name',
        build: text(renderLogo(spec, 'stacked')),
      },
      {
        path: 'logo/one-colour.svg',
        group: 'Logo',
        note: 'Single ink colour for print & embroidery',
        build: text(renderLogo(spec, 'primary', 'mono')),
      },
      {
        path: 'logo/reversed.svg',
        group: 'Logo',
        note: 'White, for dark backgrounds',
        build: text(renderLogo(spec, 'primary', 'reversed')),
      },
      {
        path: 'favicon/favicon.svg',
        group: 'Favicon & app icon',
        note: 'Scalable favicon',
        build: text(renderIcon(spec, 32)),
      },
      {
        path: 'favicon/favicon-16.png',
        group: 'Favicon & app icon',
        note: '16×16 browser tab',
        build: raster(renderIcon(spec, 16), 'image/png', 1),
      },
      {
        path: 'favicon/favicon-32.png',
        group: 'Favicon & app icon',
        note: '32×32 browser tab (retina)',
        build: raster(renderIcon(spec, 32), 'image/png', 1),
      },
      {
        path: 'app-icon/app-icon-1024.png',
        group: 'Favicon & app icon',
        note: '1024×1024 for App Store / Play Store',
        build: raster(renderAppIcon(spec), 'image/png', 1),
      },
      {
        path: 'social/og-image.png',
        group: 'Social',
        note: '1200×630 link preview image',
        build: raster(
          renderOgImage(spec, colorOf(kit.colors, 'surface', '#131316')),
          'image/png',
          1,
        ),
      },
    );
  }

  const themeFile = format === 'shadcn' ? 'globals.css' : 'brand.css';
  entries.push({
    path: `theme/${themeFile}`,
    group: 'Theme',
    note:
      format === 'shadcn'
        ? 'Light + dark tokens, OKLCH ramps, radius, shadows, spacing & type scale'
        : 'CSS variables: ramps, light + dark tokens, look & fonts',
    build: text(format === 'shadcn' ? buildShadcnTheme(kit) : buildPlainCss(kit)),
  });

  const look = lookOf(kit.look);
  for (const icon of BRAND_ICONS) {
    entries.push({
      path: `icons/${componentName(icon)}.tsx`,
      group: 'Icons',
      note: 'React component',
      build: text(iconComponentSource(icon, look)),
    });
  }
  entries.push({
    path: 'icons/index.ts',
    group: 'Icons',
    note: 'Barrel export',
    build: text(iconIndexSource()),
  });

  entries.push({
    path: 'README.txt',
    group: 'Docs',
    note: 'What each file is and how to use it',
    build: text(buildReadme(kit, format, themeFile)),
  });
  return entries;
}

function buildReadme(kit: BrandKit, format: ThemeFormat, themeFile: string): string {
  const name = kit.name ?? 'your brand';
  const usage =
    format === 'shadcn'
      ? `- theme/${themeFile}: replace (or merge into) your app's globals.css. It follows the shadcn / Tailwind v4 token shape, so your components pick up the brand automatically. Ramps are available as bg-brand-500 etc.\n- Load the fonts named in the file via next/font or a Google Fonts <link>.`
      : `- theme/${themeFile}: import this CSS anywhere. Use var(--brand-primary-500), var(--primary), var(--brand-radius), etc. Dark tokens switch with prefers-color-scheme.`;
  return `${name} — brand kit
Generated by Deszyn.

logo/        Primary logo (SVG/PNG/JPG) plus icon-only, horizontal, stacked, one-colour and reversed versions.
favicon/     SVG + 16/32px PNG favicons.
app-icon/    1024px app-store icon.
social/      1200×630 link preview image.
theme/       ${themeFile}
icons/       Brand-matched icon set as dependency-free React components (inherit currentColor).

Usage:
${usage}
- Fonts are SIL Open Font License — free for commercial use.
`;
}

export async function downloadBrandKit(kit: BrandKit, format: ThemeFormat): Promise<void> {
  const slug = slugify(kit.name);
  const files: Record<string, Uint8Array> = {};
  for (const entry of kitEntries(kit, format)) {
    files[`${slug}/${entry.path}`] = await entry.build();
  }
  const zipped = zipSync(files, { level: 6 });
  triggerDownload(new Blob([zipped], { type: 'application/zip' }), `${slug}-brand-kit.zip`);
}
