'use client';

import {
  AnimatePresence,
  type MotionValue,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Check } from 'lucide-react';
import { useRef, useState } from 'react';
import { contrastRatio, rateContrast } from '@/lib/color';
import { cn } from '@/lib/utils';
import { useBrandTheme } from './brand-theme';
import { HERO_BRAND } from './demo-brands';
import {
  Accent,
  EASE,
  LiveLogo,
  Section,
  SectionHeading,
  useMediaQuery,
  usePrefersReducedMotion,
} from './primitives';

interface Layer {
  word: string;
  caption: string;
  description: string;
}

const LAYERS: Layer[] = [
  {
    word: 'Name',
    caption: 'USPTO · EUIPO · domains · handles · 12 languages',
    description:
      'Describe the product in a sentence. Every suggested name is screened before you get attached to it.',
  },
  {
    word: 'Logo',
    caption: 'one spec → 4 layouts, favicons, app icon, OG card',
    description:
      'Pick a direction and shape it. The logo is a spec, so every edit re-renders all its variations at once.',
  },
  {
    word: 'Palette',
    caption: 'OKLCH 50–950 · WCAG checked on every pair',
    description:
      'Your colour becomes a full ramp with light and dark tokens, and anything that fails contrast gets fixed.',
  },
  {
    word: 'Theme',
    caption: 'globals.css for shadcn + Tailwind v4 · 28 files',
    description:
      'Download one zip and paste one file. Your app is on-brand before the first component ships.',
  },
];

const CLEARANCE = ['USPTO clear', 'EUIPO clear', 'inkline.dev', '@inkline'];

function NameRow() {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="font-display text-2xl font-medium text-white">Inkline</span>
      <div className="flex flex-wrap gap-1.5">
        {CLEARANCE.map((c) => (
          <span
            key={c}
            className="flex items-center gap-1 rounded-md bg-emerald-400/10 px-2 py-0.5 text-[11px] text-emerald-300"
          >
            <Check className="size-3" strokeWidth={3} aria-hidden="true" /> {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function LogoRow() {
  const { logo } = useBrandTheme();
  const spec = { ...HERO_BRAND.spec, ...logo };
  return (
    <div className="flex items-center gap-5">
      <LiveLogo spec={spec} layout="icon" className="h-10" />
      <LiveLogo spec={spec} layout="horizontal" className="h-9" />
      <span className="ml-auto hidden font-mono text-[11px] text-white/35 sm:inline">
        svg · png · jpg
      </span>
    </div>
  );
}

function PaletteRow() {
  const { ramp } = useBrandTheme();
  const ratio = contrastRatio(ramp[4].hex, '#0A0A0B');
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex h-7 overflow-hidden rounded-md">
        {ramp.map((c) => (
          <span key={c.step} className="flex-1" style={{ background: c.hex }} />
        ))}
      </div>
      <span className="font-mono text-[11px] text-white/45">
        400 on surface · {ratio.toFixed(1)}:1{' '}
        <span className="text-emerald-300">{rateContrast(ratio)}</span>
      </span>
    </div>
  );
}

function ThemeRow() {
  const { ramp } = useBrandTheme();
  return (
    <pre className="overflow-hidden font-mono text-[11.5px] leading-[1.7] text-white/55">
      <span className="text-sky-300">:root</span> {'{'}
      {'\n  '}
      <span className="text-violet-300">--primary</span>:{' '}
      <span className="text-amber-200">{ramp[5].oklch}</span>;{'\n  '}
      <span className="text-violet-300">--radius</span>:{' '}
      <span className="text-amber-200">0.875rem</span>;{'\n'}
      {'}'}
    </pre>
  );
}

const ROWS = [NameRow, LogoRow, PaletteRow, ThemeRow];

function KitPanel({ active }: { active: number }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0b0c11]/90 shadow-[0_40px_100px_-40px_color-mix(in_oklab,var(--brand-600)_60%,transparent)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/6 px-5 py-3">
        <span className="font-mono text-xs text-white/50">brand-kit / inkline</span>
        <span className="font-mono text-xs text-white/40 tabular-nums">
          {active + 1}/{LAYERS.length} layers
        </span>
      </div>
      <ol className="flex flex-col">
        {LAYERS.map((layer, i) => {
          const Row = ROWS[i];
          return (
            <li
              key={layer.word}
              className={cn(
                'relative border-b border-white/5 px-5 py-4 transition-colors duration-500 last:border-b-0',
                i === active && 'bg-white/2.5',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-y-0 left-0 w-px transition-colors duration-500',
                  i === active ? 'bg-brand-400' : 'bg-transparent',
                )}
              />
              <span className="mb-2 block font-mono text-[10px] tracking-[0.18em] text-white/35 uppercase">
                {String(i + 1).padStart(2, '0')} · {layer.word}
              </span>
              <div className="min-h-14">
                <AnimatePresence mode="wait" initial={false}>
                  {i <= active ? (
                    <motion.div
                      key="row"
                      initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    >
                      <Row />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      exit={{ opacity: 0 }}
                      className="flex flex-col gap-2 pt-1"
                    >
                      <span className="h-2 w-2/3 rounded-full bg-white/5" />
                      <span className="h-2 w-1/3 rounded-full bg-white/5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const RINGS = [90, 150, 215, 285, 360, 440];

function Rings({ scale }: { scale: MotionValue<number> }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="-460 -460 920 920"
      style={{ scale }}
      className="pointer-events-none absolute top-1/2 left-[22%] size-230 -translate-1/2 text-brand-400"
    >
      {RINGS.map((r, i) => (
        <circle
          key={r}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.22 - i * 0.03}
          strokeDasharray={i % 2 ? '2 6' : undefined}
        />
      ))}
    </motion.svg>
  );
}

function PinnedDescent() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const ringScale = useTransform(scrollYProgress, [0, 1], [0.85, 1.6]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(LAYERS.length - 1, Math.floor(v * LAYERS.length)));
  });

  const layer = LAYERS[active];

  return (
    <div ref={trackRef} className="relative h-[320vh]">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <Rings scale={ringScale} />
        <div className="relative grid w-full grid-cols-[1fr_1.05fr] items-center gap-14">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex gap-6 font-mono text-[11px] tracking-[0.18em] uppercase">
                {LAYERS.map((l, i) => (
                  <span
                    key={l.word}
                    className={cn(
                      'transition-colors duration-300',
                      i === active ? 'text-brand-400' : 'text-white/30',
                    )}
                  >
                    {String(i + 1).padStart(2, '0')} {l.word}
                  </span>
                ))}
              </div>
              <div className="h-px w-full max-w-md bg-white/10">
                <motion.div
                  style={{ scaleX: scrollYProgress }}
                  className="h-full origin-left bg-brand-400"
                />
              </div>
            </div>

            <div className="relative h-36">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={layer.word}
                  initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -30, filter: 'blur(12px)' }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="absolute font-display text-[clamp(4.5rem,9vw,8.5rem)] leading-none font-medium tracking-tighter text-white"
                >
                  {layer.word}
                  <span className="text-brand-400">.</span>
                </motion.h3>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={layer.word}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="flex max-w-md flex-col gap-3"
              >
                <span className="font-mono text-xs text-brand-400">{layer.caption}</span>
                <p className="text-lg leading-8 text-white/60">{layer.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <KitPanel active={active} />
        </div>
      </div>
    </div>
  );
}

function LayerList() {
  return (
    <ol className="mt-14 flex flex-col gap-4">
      {LAYERS.map((layer, i) => {
        const Row = ROWS[i];
        return (
          <li
            key={layer.word}
            className="flex flex-col gap-4 rounded-xl border border-white/8 bg-[#0b0c11] p-6"
          >
            <span className="font-mono text-[11px] tracking-[0.18em] text-brand-400 uppercase">
              Layer {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="font-display text-5xl font-medium tracking-tighter text-white">
              {layer.word}
              <span className="text-brand-400">.</span>
            </h3>
            <p className="text-[15px] leading-7 text-white/60">{layer.description}</p>
            <div className="rounded-xl border border-white/6 bg-black/30 p-4">
              <Row />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function HowItWorks() {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const reduced = usePrefersReducedMotion();

  return (
    <Section id="how-it-works">
      <SectionHeading
        index="01"
        eyebrow="How it works"
        title={
          <>
            Four layers, <Accent>one conversation</Accent>
          </>
        }
        description="Scroll through what Deszyn builds for you, in the order you approve it."
      />
      {desktop && !reduced ? <PinnedDescent /> : <LayerList />}
    </Section>
  );
}
