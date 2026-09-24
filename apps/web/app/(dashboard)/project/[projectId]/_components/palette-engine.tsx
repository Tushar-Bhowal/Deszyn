'use client';

import { Check, Wand2, X } from 'lucide-react';

import {
  buildThemeTokens,
  type ContrastCheck,
  closestStep,
  contrastChecks,
  contrastRatio,
  nearestPassing,
  type RampColor,
  type TokenSet,
} from '@/lib/color';
import type { BrandColor, FontPairing, LookPreset } from '@/lib/contracts';
import { shadowOf } from '@/lib/theme-export';
import { cn } from '@/lib/utils';

function Ramp({ label, ramp, base }: { label: string; ramp: RampColor[]; base: string }) {
  const baseStep = closestStep(base);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[0.7rem] text-neutral-400">{label}</span>
      <div className="grid grid-cols-11 gap-0.5">
        {ramp.map((c) => (
          <div key={c.step} className="flex flex-col items-center gap-1">
            <span
              title={`${label}-${c.step} · ${c.hex} · ${c.oklch}`}
              className={cn(
                'h-7 w-full rounded-sm',
                c.step === baseStep && 'ring-2 ring-white/80 ring-offset-1 ring-offset-[#0b0b0d]',
              )}
              style={{ background: c.hex }}
            />
            <span className="font-mono text-[0.55rem] text-neutral-500">{c.step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const RATING_STYLE: Record<ContrastCheck['rating'], string> = {
  AAA: 'bg-emerald-500/15 text-emerald-300',
  AA: 'bg-emerald-500/15 text-emerald-300',
  'AA Large': 'bg-amber-500/15 text-amber-200',
  Fail: 'bg-red-500/15 text-red-300',
};

function ContrastRow({
  check,
  fix,
}: {
  check: ContrastCheck;
  fix?: { label: string; apply: () => void };
}) {
  return (
    <li className="flex items-center gap-3 py-1.5">
      <span
        className="grid h-7 w-10 shrink-0 place-items-center rounded-md border border-white/10 text-sm font-semibold"
        style={{ color: check.fg, background: check.bg }}
        aria-hidden="true"
      >
        Aa
      </span>
      <span className="flex-1 text-xs text-neutral-300">{check.label}</span>
      {fix && (
        <button
          type="button"
          onClick={fix.apply}
          className="flex items-center gap-1 rounded-md border border-[#2c3d6e] bg-[#111f3d] px-2 py-0.5 text-[0.68rem] text-[#cddcff] transition-colors hover:bg-[#16264d]"
        >
          <Wand2 className="size-3" />
          {fix.label}
        </button>
      )}
      <span className="w-10 text-right font-mono text-[0.7rem] text-neutral-400">
        {check.ratio.toFixed(1)}:1
      </span>
      <span
        className={cn(
          'flex w-[4.75rem] items-center justify-center gap-1 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[0.62rem] font-medium',
          RATING_STYLE[check.rating],
        )}
      >
        {check.pass ? <Check className="size-2.5" /> : <X className="size-2.5" />}
        {check.rating}
      </span>
    </li>
  );
}

function ComponentPreview({
  tokens,
  mode,
  look,
  pairing,
}: {
  tokens: TokenSet;
  mode: 'light' | 'dark';
  look: LookPreset;
  pairing: FontPairing;
}) {
  const radius = `${look.radius}rem`;
  const shadow = shadowOf(look).md;
  return (
    <div
      className="flex flex-col gap-3 border p-4"
      style={{
        background: tokens.background,
        color: tokens.foreground,
        borderColor: tokens.border,
        borderRadius: radius,
        fontFamily: pairing.bodyVar,
      }}
    >
      <span
        className="text-[0.62rem] tracking-wide uppercase"
        style={{ color: tokens['muted-foreground'] }}
      >
        {mode} mode
      </span>
      <div
        className="flex flex-col gap-2 border p-3"
        style={{
          background: tokens.card,
          borderColor: tokens.border,
          borderRadius: radius,
          boxShadow: shadow,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-base font-semibold" style={{ fontFamily: pairing.displayVar }}>
            Invoices
          </span>
          <span
            className="px-2 py-0.5 text-[0.65rem] font-medium"
            style={{
              background: tokens.accent,
              color: tokens['accent-foreground'],
              borderRadius: '999px',
            }}
          >
            New
          </span>
        </div>
        <p className="text-xs" style={{ color: tokens['muted-foreground'] }}>
          3 invoices are due this week.{' '}
          <span className="underline underline-offset-2" style={{ color: tokens.primary }}>
            Review them
          </span>
        </p>
        <div
          className="border px-2.5 py-1.5 text-xs"
          style={{
            borderColor: tokens.input,
            borderRadius: `calc(${radius} * 0.8)`,
            color: tokens['muted-foreground'],
          }}
        >
          Search invoices…
        </div>
        <div className="flex gap-2">
          <span
            className="px-3 py-1.5 text-xs font-medium"
            style={{
              background: tokens.primary,
              color: tokens['primary-foreground'],
              borderRadius: `calc(${radius} * 0.8)`,
            }}
          >
            Send reminder
          </span>
          <span
            className="px-3 py-1.5 text-xs font-medium"
            style={{
              background: tokens.secondary,
              color: tokens['secondary-foreground'],
              borderRadius: `calc(${radius} * 0.8)`,
            }}
          >
            Later
          </span>
        </div>
      </div>
    </div>
  );
}

export function PaletteEngine({
  colors,
  onColorChange,
  look,
  pairing,
}: {
  colors: BrandColor[];
  onColorChange: (role: BrandColor['role'], hex: string) => void;
  look: LookPreset;
  pairing: FontPairing;
}) {
  const tokens = buildThemeTokens(colors);
  const checks = contrastChecks(tokens);
  const primary = tokens.light.primary;

  // A failing light-mode pair that involves the brand primary is fixed by moving it along its own
  // ramp. Dark tokens are derived from light ones, so they never get a fix of their own.
  const fixFor = (check: ContrastCheck) => {
    if (check.pass || check.mode !== 'light') return undefined;
    if (check.fg !== primary && check.bg !== primary) return undefined;
    const against = check.fg === primary ? check.bg : check.fg;
    const step = nearestPassing(tokens.ramps.primary, against, closestStep(primary));
    if (!step || contrastRatio(step.hex, against) < 4.5) return undefined;
    return {
      label: `Use ${step.step}`,
      apply: () => onColorChange('primary', step.hex),
    };
  };

  const failing = checks.filter((c) => !c.pass).length;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium text-neutral-300">Full shade scales</h3>
          <p className="text-xs text-neutral-500">
            50–950 in OKLCH, so every step looks evenly spaced. The ringed swatch is your colour.
          </p>
        </div>
        <Ramp label="primary" ramp={tokens.ramps.primary} base={primary} />
        <Ramp
          label="accent"
          ramp={tokens.ramps.accent}
          base={colors.find((c) => c.role === 'accent')?.hex ?? tokens.light.accent}
        />
        <Ramp
          label="neutral"
          ramp={tokens.ramps.neutral}
          base={colors.find((c) => c.role === 'neutral')?.hex ?? '#8A8F98'}
        />
      </section>

      <section className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium text-neutral-300">Contrast checks</h3>
          <span className={cn('text-xs', failing ? 'text-amber-200' : 'text-emerald-300')}>
            {failing ? `${failing} below WCAG AA` : 'All pass WCAG AA'}
          </span>
        </div>
        {(['light', 'dark'] as const).map((mode) => (
          <div key={mode} className="flex flex-col">
            <span className="pt-2 text-[0.64rem] tracking-wide text-neutral-500 uppercase">
              {mode}
            </span>
            <ul className="divide-y divide-white/[0.05]">
              {checks
                .filter((c) => c.mode === mode)
                .map((check) => (
                  <ContrastRow key={check.id} check={check} fix={fixFor(check)} />
                ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <div>
          <h3 className="text-sm font-medium text-neutral-300">On real components</h3>
          <p className="text-xs text-neutral-500">
            Dark mode is generated for you — deep brand colours are lifted so they stay readable.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <ComponentPreview tokens={tokens.light} mode="light" look={look} pairing={pairing} />
          <ComponentPreview tokens={tokens.dark} mode="dark" look={look} pairing={pairing} />
        </div>
      </section>
    </div>
  );
}
