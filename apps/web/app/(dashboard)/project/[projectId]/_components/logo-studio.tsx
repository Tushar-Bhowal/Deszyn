'use client';

import { AlertTriangle, Check, Download, RotateCcw } from 'lucide-react';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { colorOf } from '@/lib/color';
import type { LogoSpec } from '@/lib/contracts';
import { downloadSvg, svgToRaster } from '@/lib/export-svg';
import {
  geometryFacts,
  LOGO_FONTS,
  LOGO_SYMBOLS,
  renderAppIcon,
  renderIcon,
  renderLogo,
  renderOgImage,
  stressTest,
} from '@/lib/logo';
import { mockLogos, mockSimilarity } from '@/lib/mock/brand';
import { cn } from '@/lib/utils';
import { SimilarityPill } from './logo-output';
import { useStudio } from './studio-provider';

function SvgView({
  svg,
  className,
  style,
}: {
  svg: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn('[&>svg]:h-full [&>svg]:w-auto [&>svg]:max-w-full', className)}
      style={style}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG rendered locally from a LogoSpec (text is escaped)
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

interface Variation {
  id: string;
  label: string;
  note: string;
  svg: string;
  light?: boolean;
  png?: number;
}

function variationsOf(spec: LogoSpec, surface: string): Variation[] {
  return [
    { id: 'primary', label: 'Primary', note: 'Your main logo', svg: renderLogo(spec) },
    { id: 'icon', label: 'Icon only', note: 'Avatars, app tiles', svg: renderLogo(spec, 'icon') },
    {
      id: 'horizontal',
      label: 'Horizontal',
      note: 'Website headers',
      svg: renderLogo(spec, 'horizontal'),
    },
    {
      id: 'stacked',
      label: 'Stacked',
      note: 'Square spaces, merch',
      svg: renderLogo(spec, 'stacked'),
    },
    {
      id: 'one-colour',
      label: 'One colour',
      note: 'Print, embroidery, stamps',
      svg: renderLogo(spec, 'primary', 'mono'),
      light: true,
    },
    {
      id: 'reversed',
      label: 'Reversed',
      note: 'On dark or photo backgrounds',
      svg: renderLogo(spec, 'primary', 'reversed'),
    },
    {
      id: 'app-icon',
      label: 'App icon',
      note: '1024×1024 PNG',
      svg: renderAppIcon(spec),
      png: 1,
    },
    {
      id: 'og-image',
      label: 'Social image',
      note: '1200×630 link preview',
      svg: renderOgImage(spec, surface),
      png: 1,
    },
  ];
}

function VariationCard({ v, slug }: { v: Variation; slug: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
      <SvgView
        svg={v.svg}
        className={cn(
          'grid h-24 place-items-center rounded-lg p-3',
          v.light ? 'bg-white' : 'bg-[#0d0d0f]',
        )}
      />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-200">{v.label}</p>
          <p className="truncate text-[0.68rem] text-neutral-500">{v.note}</p>
        </div>
        <button
          type="button"
          aria-label={`Download ${v.label}`}
          onClick={() =>
            v.png
              ? svgToRaster(v.svg, 'image/png', `${slug}-${v.id}.png`, v.png)
              : downloadSvg(v.svg, `${slug}-${v.id}.svg`)
          }
          className="grid size-7 shrink-0 place-items-center rounded-md text-neutral-400 transition-colors hover:bg-white/5 hover:text-neutral-100"
        >
          <Download className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function BrowserTab({ spec, name }: { spec: LogoSpec; name: string }) {
  return (
    <div className="flex items-center gap-2 rounded-t-lg border border-white/10 border-b-0 bg-[#1c1c20] px-3 py-1.5">
      <SvgView svg={renderIcon(spec, 16)} className="size-4" />
      <span className="truncate text-xs text-neutral-300">{name} — Dashboard</span>
    </div>
  );
}

function StressPanel({ spec, name }: { spec: LogoSpec; name: string }) {
  const facts = geometryFacts(spec);
  const results = stressTest(spec);
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Tiny sizes</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[#0d0d0f] p-3">
            <BrowserTab spec={spec} name={name} />
            <p className="mt-2 text-[0.68rem] text-neutral-500">Favicon at 16px</p>
          </div>
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#0d0d0f] p-3">
            <div className="flex items-end gap-4">
              <SvgView svg={renderLogo(spec)} className="h-4" />
              <SvgView svg={renderLogo(spec, 'icon')} className="h-8" />
            </div>
            <p className="mt-2 text-[0.68rem] text-neutral-500">Primary at 16px · icon at 32px</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Backgrounds</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'White', bg: '#FFFFFF', svg: renderLogo(spec) },
            { label: 'Dark', bg: '#0B0B0D', svg: renderLogo(spec) },
            { label: 'Brand', bg: spec.primary, svg: renderLogo(spec, 'primary', 'reversed') },
            {
              label: 'Photo',
              bg: 'linear-gradient(135deg,#6b4f3a,#c89f73 45%,#2f3b2c)',
              svg: renderLogo(spec, 'primary', 'reversed'),
            },
          ].map((b) => (
            <div key={b.label} className="flex flex-col gap-1">
              <SvgView
                svg={b.svg}
                style={{ background: b.bg }}
                className="grid h-16 place-items-center rounded-lg border border-white/[0.07] p-3"
              />
              <span className="text-[0.68rem] text-neutral-500">{b.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Results</h3>
        <ul className="flex flex-col gap-1.5">
          {results.map((r) => (
            <li key={r.text} className="flex gap-2 text-xs leading-relaxed">
              {r.ok ? (
                <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-400" aria-label="Pass" />
              ) : (
                <AlertTriangle
                  className="mt-0.5 size-3.5 shrink-0 text-amber-300"
                  aria-label="Warning"
                />
              )}
              <span className="text-pretty text-neutral-300">{r.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <h3 className="text-sm font-medium text-neutral-300">Built as real vectors</h3>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div>
            <dt className="text-[0.68rem] text-neutral-500">Curve anchors</dt>
            <dd className="font-mono text-lg text-neutral-100">{facts.anchors}</dd>
          </div>
          <div>
            <dt className="text-[0.68rem] text-neutral-500">Exact circles</dt>
            <dd className="font-mono text-lg text-neutral-100">{facts.trueCircles}</dd>
          </div>
          <div>
            <dt className="text-[0.68rem] text-neutral-500">Text</dt>
            <dd className="text-sm leading-7 text-neutral-100">
              {facts.liveText ? 'Live font' : 'Outlined'}
            </dd>
          </div>
        </dl>
        <p className="text-[0.68rem] text-neutral-500">
          Drawn from geometric primitives, not traced from a bitmap — scales cleanly to a billboard
          and cuts cleanly in vinyl.
        </p>
      </section>
    </div>
  );
}

function EditPanel({ spec }: { spec: LogoSpec }) {
  const { brandKit, updateLogoSpec } = useStudio();
  const font = LOGO_FONTS.find((f) => f.family === spec.fontFamily) ?? LOGO_FONTS[0];
  const original = brandKit.logo
    ? mockLogos(spec.text).find((l) => l.id === brandKit.logo?.conceptId)?.spec
    : undefined;
  const paletteColors = brandKit.colors.filter((c) => c.role === 'primary' || c.role === 'accent');

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs text-neutral-500">
        Changes apply to this logo instantly — nothing is regenerated, so the rest stays exactly as
        it is.
      </p>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Colours</h3>
        <div className="grid grid-cols-2 gap-2">
          {(['primary', 'secondary'] as const).map((key) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2"
            >
              <span
                className="relative size-8 shrink-0 overflow-hidden rounded-md border border-white/10 focus-within:ring-2 focus-within:ring-[#4f7bff] focus-within:ring-offset-2 focus-within:ring-offset-[#0b0b0d]"
                style={{ background: spec[key] }}
              >
                <input
                  type="color"
                  value={spec[key]}
                  onChange={(e) => updateLogoSpec({ [key]: e.target.value.toUpperCase() })}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  aria-label={`${key} logo colour`}
                />
              </span>
              <span className="flex-1 text-sm text-neutral-200 capitalize">{key}</span>
              <span className="font-mono text-xs text-neutral-500 uppercase">{spec[key]}</span>
            </label>
          ))}
        </div>
        {paletteColors.length === 2 && (
          <button
            type="button"
            onClick={() =>
              updateLogoSpec({
                primary: colorOf(brandKit.colors, 'primary', spec.primary),
                secondary: colorOf(brandKit.colors, 'accent', spec.secondary),
              })
            }
            className="self-start text-xs text-[#9cbaff] transition-colors hover:text-[#cddcff]"
          >
            Use my brand palette
          </button>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Symbol</h3>
        {spec.kind === 'wordmark' && (
          <p className="text-xs text-neutral-500">
            A wordmark is text only — the symbol shows in the icon, horizontal, stacked and app-icon
            versions.
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {LOGO_SYMBOLS.map((symbol) => {
            const preview = { ...spec, symbol: symbol.id };
            const active = spec.symbol === symbol.id;
            const similarity = mockSimilarity({ ...preview, kind: 'abstract' });
            return (
              <button
                key={symbol.id}
                type="button"
                onClick={() => updateLogoSpec({ symbol: symbol.id })}
                aria-pressed={active}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-colors',
                  active
                    ? 'border-[#4f7bff] bg-[#101a33]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05]',
                )}
              >
                <SvgView svg={renderLogo(preview, 'icon')} className="h-10" />
                <span className="text-[0.7rem] text-neutral-300">{symbol.label}</span>
                <span
                  className={cn(
                    'text-[0.62rem]',
                    similarity.verdict === 'close'
                      ? 'text-red-300'
                      : similarity.verdict === 'similar'
                        ? 'text-amber-200'
                        : 'text-emerald-300',
                  )}
                >
                  {similarity.verdict === 'close'
                    ? 'Look-alike risk'
                    : `${similarity.score}% similar`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">Font</h3>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {LOGO_FONTS.map((f) => (
            <button
              key={f.family}
              type="button"
              onClick={() => updateLogoSpec({ fontFamily: f.family })}
              aria-pressed={spec.fontFamily === f.family}
              className={cn(
                'flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors',
                spec.fontFamily === f.family
                  ? 'border-[#4f7bff] bg-[#101a33]'
                  : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05]',
              )}
            >
              <span
                className="text-base text-neutral-100"
                style={{ fontFamily: `var(${f.cssVar})` }}
              >
                {spec.text}
              </span>
              <span className="text-[0.66rem] text-neutral-500">{f.family}</span>
            </button>
          ))}
        </div>
        <p className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5 text-[0.72rem] leading-relaxed text-neutral-400">
          <span className="text-neutral-200">{font.family}</span> · {font.license} — free for
          commercial use, embedding in apps and print. Source: Google Fonts.
        </p>
      </section>

      {original && (
        <button
          type="button"
          onClick={() =>
            updateLogoSpec({
              symbol: original.symbol,
              fontFamily: original.fontFamily,
              primary: original.primary,
              secondary: original.secondary,
            })
          }
          className="flex items-center gap-1.5 self-start text-xs text-neutral-500 transition-colors hover:text-neutral-300"
        >
          <RotateCcw className="size-3.5" />
          Reset to the original concept
        </button>
      )}
    </div>
  );
}

export function LogoStudio() {
  const { logoStudioOpen, closeLogoStudio, brandKit } = useStudio();
  const logo = brandKit.logo;
  const slug = (brandKit.name ?? 'logo').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const surface = colorOf(brandKit.colors, 'surface', '#131316');

  return (
    <Sheet
      open={logoStudioOpen && Boolean(logo)}
      onOpenChange={(open) => {
        if (!open) closeLogoStudio();
      }}
    >
      <SheetContent
        side="right"
        className="w-full gap-0 border-white/[0.08] bg-[#0b0b0d] p-0 text-foreground sm:max-w-xl"
      >
        <SheetHeader className="border-white/[0.06] border-b">
          <SheetTitle className="font-display">Logo studio</SheetTitle>
          <SheetDescription>
            Every version you need, a stress test, and precise edits.
          </SheetDescription>
        </SheetHeader>

        {logo && (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            <div className="flex flex-col gap-2 rounded-2xl border border-white/[0.07] bg-[#0d0d0f] p-4">
              <SvgView svg={logo.svg} className="grid h-20 place-items-center" />
              <SimilarityPill similarity={mockSimilarity(logo.spec)} />
            </div>

            <Tabs defaultValue="variations">
              <TabsList className="w-full">
                <TabsTrigger value="variations">Variations</TabsTrigger>
                <TabsTrigger value="stress">Stress test</TabsTrigger>
                <TabsTrigger value="edit">Edit</TabsTrigger>
              </TabsList>
              <TabsContent value="variations" className="pt-2">
                <div className="grid grid-cols-2 gap-2">
                  {variationsOf(logo.spec, surface).map((v) => (
                    <VariationCard key={v.id} v={v} slug={slug} />
                  ))}
                </div>
                <p className="mt-3 text-[0.68rem] text-neutral-500">
                  Favicons (16/32px) are in the brand kit download, alongside all of the above.
                </p>
              </TabsContent>
              <TabsContent value="stress" className="pt-2">
                <StressPanel spec={logo.spec} name={brandKit.name ?? logo.spec.text} />
              </TabsContent>
              <TabsContent value="edit" className="pt-2">
                <EditPanel spec={logo.spec} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
