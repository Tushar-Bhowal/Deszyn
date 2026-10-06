'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Wand2 } from 'lucide-react';
import { useId, useState } from 'react';
import {
  buildRamp,
  closestStep,
  contrastRatio,
  nearestPassing,
  RAMP_STEPS,
  type RampColor,
  rateContrast,
} from '@/lib/color';
import type { LogoSpec, LogoSymbol } from '@/lib/contracts';
import { LOGO_FONTS, LOGO_SYMBOLS } from '@/lib/logo';
import { PALETTE_OPTIONS } from '@/lib/mock/brand';
import { cn } from '@/lib/utils';
import { LANDING_PALETTES } from './brand-theme';
import { HERO_BRAND } from './demo-brands';
import { Accent, Brackets, LiveLogo, Reveal, Section, SectionHeading } from './primitives';

const LOGO_COLORS = PALETTE_OPTIONS.map((p) => ({
  label: p.label,
  primary: p.colors[0].hex,
  secondary: p.colors[1].hex,
}));

const label = 'font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase';

function AssetTile({
  file,
  className,
  children,
}: {
  file: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={cn('flex flex-col gap-2', className)}>
      <div className="grid h-24 place-items-center overflow-hidden rounded-xl border border-white/8 bg-black/30 p-3">
        {children}
      </div>
      <figcaption className="truncate font-mono text-[10.5px] text-white/40">{file}</figcaption>
    </figure>
  );
}

function LogoLab() {
  const nameId = useId();
  const fontId = useId();
  const [text, setText] = useState(HERO_BRAND.spec.text);
  const [symbol, setSymbol] = useState<LogoSymbol>(HERO_BRAND.spec.symbol);
  const [fontFamily, setFontFamily] = useState(HERO_BRAND.spec.fontFamily);
  const [colorIndex, setColorIndex] = useState(0);

  const color = LOGO_COLORS[colorIndex];
  const spec: LogoSpec = {
    ...HERO_BRAND.spec,
    text: text.trim() || 'Brand',
    symbol,
    fontFamily,
    primary: color.primary,
    secondary: color.secondary,
  };

  return (
    <div className="relative flex flex-col rounded-xl border border-white/10 bg-[#0b0c11]">
      <Brackets />
      <div className="grid gap-4 border-b border-white/6 p-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className={label}>
            Name
          </label>
          <input
            id={nameId}
            value={text}
            maxLength={18}
            onChange={(e) => setText(e.target.value)}
            className="h-9 rounded-xl border border-white/10 bg-white/3 px-3 text-sm text-white outline-none focus-visible:border-brand-400"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={fontId} className={label}>
            Font
          </label>
          <select
            id={fontId}
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            className="h-9 rounded-xl border border-white/10 bg-[#0b0c11] px-3 text-sm text-white outline-none focus-visible:border-brand-400"
          >
            {LOGO_FONTS.map((f) => (
              <option key={f.family} value={f.family}>
                {f.family}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(label, 'mb-2')}>Symbol</legend>
          <div className="flex gap-1.5">
            {LOGO_SYMBOLS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={symbol === s.id}
                aria-label={s.label}
                onClick={() => setSymbol(s.id)}
                className={cn(
                  'grid size-9 place-items-center rounded-xl border p-1.5 transition-colors',
                  symbol === s.id
                    ? 'border-brand-400/70 bg-brand-500/10'
                    : 'border-white/8 bg-white/3 hover:border-white/20',
                )}
              >
                <LiveLogo spec={{ ...spec, symbol: s.id }} layout="icon" className="size-5" />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(label, 'mb-2')}>Colour</legend>
          <div className="flex h-9 items-center gap-2">
            {LOGO_COLORS.map((c, i) => (
              <button
                key={c.label}
                type="button"
                aria-pressed={colorIndex === i}
                aria-label={c.label}
                onClick={() => setColorIndex(i)}
                className={cn(
                  'size-7 rounded-full transition-shadow',
                  colorIndex === i && 'ring-2 ring-white/80 ring-offset-2 ring-offset-[#0b0c11]',
                )}
                style={{ background: c.primary }}
              />
            ))}
          </div>
        </fieldset>
      </div>

      <div className="relative grid h-48 place-items-center overflow-hidden border-b border-white/6 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[24px_24px]">
        <span className={cn(label, 'absolute top-3 left-4')}>logo/horizontal.svg</span>
        <LiveLogo spec={spec} layout="horizontal" className="h-16 max-w-[85%]" />
      </div>

      <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
        <AssetTile file="app-icon/app-icon-1024.png">
          <LiveLogo spec={spec} asset="app-icon" className="size-16" />
        </AssetTile>
        <AssetTile file="favicon/favicon-32.png">
          <div className="flex w-full items-center gap-2 rounded-t-xl border border-b-0 border-white/10 bg-white/5 px-2.5 py-2">
            <LiveLogo spec={spec} asset="favicon" className="size-4 shrink-0" />
            <span className="truncate text-[11px] text-white/70">{spec.text}</span>
          </div>
        </AssetTile>
        <AssetTile file="logo/reversed.svg" className="col-span-2 sm:col-span-1">
          <div
            className="grid size-full place-items-center rounded-lg"
            style={{ background: spec.primary }}
          >
            <LiveLogo spec={spec} layout="horizontal" mode="reversed" className="h-7 max-w-[90%]" />
          </div>
        </AssetTile>
        <figure className="col-span-2 flex flex-col gap-2 sm:col-span-3">
          <LiveLogo
            spec={spec}
            asset="og"
            className="aspect-1200/630 w-full overflow-hidden rounded-xl border border-white/8 [&>svg]:h-auto [&>svg]:w-full"
          />
          <figcaption className="font-mono text-[10.5px] text-white/40">
            social/og-image.png · 1200×630
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

const SWATCHES = [
  ...LANDING_PALETTES.map((p) => ({ name: p.label, hex: p.primary })),
  { name: 'Yellow', hex: '#FACC15' },
  { name: 'Cyan', hex: '#22D3EE' },
];

interface Pair {
  name: string;
  fg: (c: RampColor) => string;
  bg: (c: RampColor) => string;
  /** The fixed background to search a passing ramp step against. */
  against: string;
}

const PAIRS: Pair[] = [
  { name: 'White text on button', fg: () => '#FFFFFF', bg: (c) => c.hex, against: '#FFFFFF' },
  { name: 'Brand text on dark', fg: (c) => c.hex, bg: () => '#0A0A0B', against: '#0A0A0B' },
  { name: 'Brand text on light', fg: (c) => c.hex, bg: () => '#FFFFFF', against: '#FFFFFF' },
];

function ContrastLab() {
  const pickerId = useId();
  const [hex, setHex] = useState(LANDING_PALETTES[0].primary);
  const [fixedFor, setFixedFor] = useState<string | null>(null);

  const pick = (next: string) => {
    setHex(next);
    setFixedFor(null);
  };
  const ramp = buildRamp(hex);
  const base = ramp[RAMP_STEPS.indexOf(closestStep(hex))];
  const fixed = fixedFor === hex;

  const rows = PAIRS.map((pair) => {
    const passing = nearestPassing(ramp, pair.against, base.step) ?? base;
    const used = fixed ? passing : base;
    const ratio = contrastRatio(pair.fg(used), pair.bg(used));
    return {
      pair,
      used,
      moved: fixed && passing.step !== base.step,
      ratio,
      rating: rateContrast(ratio),
    };
  });
  const failing = rows.some((r) => r.rating === 'Fail' || r.rating === 'AA Large');

  return (
    <div className="relative flex flex-col gap-5 self-start rounded-xl border border-white/10 bg-[#0b0c11] p-5 lg:sticky lg:top-24">
      <Brackets />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg font-medium text-white">Contrast lab</p>
          <p className="mt-0.5 font-mono text-[11px] text-white/40">
            buildRamp · contrastRatio · nearestPassing
          </p>
        </div>
        <label
          htmlFor={pickerId}
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-2.5 py-1.5 font-mono text-xs text-white/70"
        >
          {hex.toUpperCase()}
          <input
            id={pickerId}
            type="color"
            value={hex.toLowerCase()}
            onChange={(e) => pick(e.target.value.toUpperCase())}
            className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
          />
        </label>
      </div>

      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Example colours</legend>
        {SWATCHES.map((s) => (
          <button
            key={s.hex}
            type="button"
            aria-pressed={hex === s.hex}
            aria-label={s.name}
            onClick={() => pick(s.hex)}
            className={cn(
              'size-7 rounded-full',
              hex === s.hex && 'ring-2 ring-white/80 ring-offset-2 ring-offset-[#0b0c11]',
            )}
            style={{ background: s.hex }}
          />
        ))}
      </fieldset>

      <div className="flex gap-1">
        {ramp.map((c) => (
          <div key={c.step} className="flex flex-1 flex-col items-center gap-1.5">
            <span
              className={cn(
                'h-12 w-full rounded-md',
                c.step === base.step && 'ring-2 ring-white/70 ring-offset-2 ring-offset-[#0b0c11]',
              )}
              style={{ background: c.hex }}
            />
            <span className="font-mono text-[9px] text-white/35">{c.step}</span>
          </div>
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {rows.map(({ pair, used, moved, ratio, rating }) => {
          const bg = pair.bg(used);
          // Meta text and badges pick whichever ink reads better on this pair's background.
          const lightBg = contrastRatio(bg, '#0A0A0B') > contrastRatio(bg, '#FFFFFF');
          const meta = lightBg ? 'rgba(10,10,11,0.7)' : 'rgba(255,255,255,0.7)';
          const passes = rating === 'AA' || rating === 'AAA';
          return (
            <li
              key={pair.name}
              className="flex items-center gap-3 rounded-xl border border-white/8 px-3 py-2.5"
              style={{ background: bg }}
            >
              <span className="text-sm font-semibold" style={{ color: pair.fg(used) }}>
                Aa
              </span>
              <span className="text-xs" style={{ color: meta }}>
                {pair.name}
              </span>
              {moved && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white"
                >
                  {base.step} <ArrowRight className="size-2.5" aria-hidden="true" /> {used.step}
                </motion.span>
              )}
              <span className="ml-auto font-mono text-xs tabular-nums" style={{ color: meta }}>
                {ratio.toFixed(1)}:1
              </span>
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[10px] font-semibold text-white',
                  passes ? 'bg-emerald-700' : 'bg-red-700',
                )}
              >
                {rating}
              </span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        disabled={!failing && !fixed}
        onClick={() => setFixedFor(fixed ? null : hex)}
        className="flex items-center justify-center gap-2 rounded-xl bg-cta-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-40"
      >
        <Wand2 className="size-4" aria-hidden="true" />
        {fixed ? 'Undo fix' : failing ? 'Fix contrast' : 'Every pair passes'}
      </button>
      <p className="font-mono text-[11px] leading-5 text-white/35">
        Fix moves each failing pair to the nearest ramp step that reaches 4.5:1, the same rule the
        studio applies to your theme.
      </p>
    </div>
  );
}

export function Playground() {
  return (
    <Section id="playground">
      <SectionHeading
        index="02"
        eyebrow="Playground"
        title={
          <>
            Edit it. <Accent>Don&rsquo;t regenerate it.</Accent>
          </>
        }
        description="This is the studio's real logo and colour engine, running in your browser. Change anything and every asset updates at once."
      />
      <Reveal className="mt-16 grid gap-5 lg:mt-20 lg:grid-cols-[1.3fr_1fr]">
        <LogoLab />
        <ContrastLab />
      </Reveal>
    </Section>
  );
}
