'use client';

import { AnimatePresence, animate, motion, useInView, useMotionValue } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check, Shuffle } from 'lucide-react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { LANDING_PALETTES } from '@/components/landing/brand-theme';
import { EASE, LiveLogo, usePrefersReducedMotion } from '@/components/landing/primitives';
import { buildRamp, readableOn } from '@/lib/color';
import type { LogoSpec } from '@/lib/contracts';
import { LOGO_SYMBOLS } from '@/lib/logo';
import { cn } from '@/lib/utils';

const CAPTION = 'block font-mono text-[8px] tracking-[0.08em] text-white/55 uppercase';
const CONTROL =
  'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[10px] text-white/55 transition-[color,background-color,scale] duration-150 hover:bg-white/5 hover:text-white active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400';

const FONTS = [
  { family: 'Space Grotesk', variable: 'var(--font-space-grotesk)', label: 'Grotesk' },
  { family: 'Sora', variable: 'var(--font-sora)', label: 'Geometric' },
];

export function AuthBrandCanvas() {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [symbolIndex, setSymbolIndex] = useState(3);
  const [fontIndex, setFontIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const reduced = usePrefersReducedMotion();
  const previewRef = useRef<HTMLElement>(null);
  const inView = useInView(previewRef, { amount: 0.1 });
  const rotation = useMotionValue(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const orbit = animate(rotation, [0, 360], { duration: 36, ease: 'linear', repeat: Infinity });
    return () => orbit.stop();
  }, [rotation, reduced, inView]);

  useEffect(() => {
    if (reduced || !inView || hovered || focused) return;
    const timer = setInterval(() => {
      setPaletteIndex((index) => (index + 1) % LANDING_PALETTES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [reduced, inView, hovered, focused]);
  const palette = LANDING_PALETTES[paletteIndex];
  const ramp = buildRamp(palette.primary);
  const font = FONTS[fontIndex];
  const symbol = LOGO_SYMBOLS[symbolIndex];
  const spec: LogoSpec = {
    kind: 'wordmark',
    text: 'Inkline',
    symbol: symbol.id,
    fontFamily: font.family,
    primary: ramp[4].hex,
    secondary: ramp[2].hex,
  };
  const ink = readableOn(palette.primary);
  const swatches = [
    { role: 'primary', color: palette.primary },
    { role: 'mid', color: ramp[4].hex },
    { role: 'light', color: ramp[2].hex },
    { role: 'paper', color: '#E9EBF0' },
  ];
  const theme = {
    '--preview-color': palette.primary,
    '--preview-light': ramp[4].hex,
    '--preview-ink': ink,
  } as CSSProperties;

  return (
    <section
      ref={previewRef}
      aria-label="Interactive brand preview"
      className="isolate grid h-full min-h-0 w-full grid-rows-[auto_minmax(0,1fr)_auto] gap-y-[clamp(0.75rem,2vh,1.5rem)]"
      style={theme}
    >
      <motion.div
        initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.7, ease: EASE }}
      >
        <h2 className="text-balance text-left font-display text-[clamp(1.75rem,4.5vh,3.5rem)] leading-[1.04] font-medium tracking-[-0.045em] text-white">
          <span className="block">Your next big thing.</span>
          <span className="block text-white/55">Its own identity.</span>
        </h2>
        <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-white/55 [@media(max-height:900px)]:hidden">
          A name, a mark, a feeling. Explore what happens when every detail belongs together.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.1, ease: EASE }}
        className="relative min-h-0"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[12%] -inset-y-[15%] -z-1 bg-[radial-gradient(ellipse,color-mix(in_oklab,var(--preview-color)_25%,transparent),transparent_68%)]"
        />
        <motion.div
          aria-hidden="true"
          style={{ rotate: reduced ? 0 : rotation }}
          className="pointer-events-none absolute -top-[22px] -right-[18px] -z-1 size-[90px] rounded-full border border-dashed border-[color-mix(in_oklab,var(--preview-light)_30%,transparent)]"
        >
          <span className="absolute top-[13px] left-[9px] size-[5px] rounded-full bg-(--preview-light) shadow-[0_0_12px_var(--preview-light)]" />
        </motion.div>
        <div className="relative h-full min-h-0 rounded-xl bg-white/4 p-1.5 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_24px_70px_-20px_rgba(0,0,0,0.75)]">
          <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto_minmax(0,0.7fr)] overflow-hidden rounded-md bg-[#0d1018]">
            <div className="flex h-[clamp(2rem,4.5vh,2.75rem)] items-center justify-between gap-3 border-b border-white/7 px-4">
              <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.1em] text-white/55 uppercase">
                <span className="size-1.5 rounded-full bg-(--preview-light)" />
                Identity playground
              </span>
              <span className="font-mono text-[9px] text-white/55">Example / 001</span>
            </div>

            <div className="grid min-h-0 grid-cols-[1.2fr_1fr]">
              <div className="relative flex min-h-0 flex-col border-r border-white/7 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-size-[20px_20px] p-[clamp(0.5rem,1.5vh,1.5rem)]">
                <span className={CAPTION}>01 / The mark</span>
                <div className="relative my-2 flex min-h-0 flex-1 items-center justify-center py-2">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[16%] inset-y-px border border-[color-mix(in_oklab,var(--preview-light)_20%,transparent)]"
                  >
                    <span className="absolute top-0 left-0 size-1 bg-(--preview-light)" />
                    <span className="absolute top-0 right-0 size-1 bg-(--preview-light)" />
                    <span className="absolute bottom-0 left-0 size-1 bg-(--preview-light)" />
                    <span className="absolute right-0 bottom-0 size-1 bg-(--preview-light)" />
                  </div>
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div
                      key={`${palette.id}-${symbol.id}-${font.family}`}
                      initial={{ opacity: 0, scale: reduced ? 1 : 0.92, y: reduced ? 0 : 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                      transition={{ duration: reduced ? 0 : 0.2 }}
                      className="flex flex-col items-center gap-[clamp(0.25rem,1vh,0.75rem)]"
                    >
                      <LiveLogo spec={spec} layout="icon" className="size-[clamp(2rem,7vh,6rem)]" />
                      <span
                        className="text-[clamp(1rem,2.5vh,1.75rem)] font-semibold tracking-tight text-white"
                        style={{ fontFamily: font.variable }}
                      >
                        Inkline
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <span className="text-center font-mono text-[8px] tracking-wider text-white/55 uppercase [@media(max-height:650px)]:hidden">
                  Small mark. Big possibility.
                </span>
              </div>

              <div className="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)_auto]">
                <div className="flex min-h-0 flex-col justify-center gap-[clamp(0.25rem,1vh,0.75rem)] border-b border-white/7 p-[clamp(0.5rem,1.5vh,1.5rem)]">
                  <span className={CAPTION}>02 / The feeling</span>
                  <div className="flex h-[clamp(1rem,4vh,3.5rem)] shrink-0 overflow-hidden rounded-md">
                    {swatches.map((swatch) => (
                      <span
                        key={swatch.role}
                        className="flex-1 transition-colors duration-300"
                        style={{ backgroundColor: swatch.color }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[9px] text-white/55">
                    {palette.label} palette
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2 p-[clamp(0.5rem,1.5vh,1.5rem)]">
                  <div>
                    <span className={CAPTION}>03 / The voice</span>
                    <p
                      className="mt-1 text-[clamp(1.25rem,4vh,3rem)] leading-none tracking-tight text-white/90"
                      style={{ fontFamily: font.variable }}
                    >
                      Aa
                    </p>
                  </div>
                  <span className="pb-0.5 text-right font-mono text-[8px] leading-relaxed text-white/55">
                    {font.family}
                    <br />
                    Regular / Bold
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-y border-white/7 bg-white/2 px-4 py-1.5 font-mono text-[8px] tracking-wider text-white/55 uppercase">
              <ArrowDown className="size-3 text-(--preview-light)" aria-hidden="true" />
              One identity. Everywhere it lives.
            </div>

            <div className="grid min-h-0 grid-cols-[1fr_1.2fr] gap-[clamp(0.5rem,1vh,1rem)] p-[clamp(0.5rem,1vh,1rem)]">
              <div className="flex min-h-0 flex-col justify-between rounded-lg bg-(--preview-color) p-[clamp(0.5rem,1.5vh,1.5rem)] text-(--preview-ink) transition-colors duration-500">
                <LiveLogo
                  spec={spec}
                  layout="icon"
                  mode={ink === '#FFFFFF' ? 'reversed' : 'mono'}
                  className="size-[clamp(1rem,3vh,1.5rem)]"
                />
                <div className="flex items-end justify-between gap-2">
                  <span
                    className="text-xs leading-snug font-medium"
                    style={{ fontFamily: font.variable }}
                  >
                    Room for your
                    <br />
                    next great idea.
                  </span>
                  <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
                </div>
              </div>
              <div className="flex min-h-0 flex-col justify-between rounded-lg bg-white/4 p-[clamp(0.5rem,1.5vh,1.5rem)] ring-1 ring-inset ring-white/6">
                <div className="flex items-center gap-1.5 text-[9px] text-white/60">
                  <LiveLogo spec={spec} layout="icon" className="size-3.5" />
                  Inkline
                  <span className="ml-auto flex gap-1" aria-hidden="true">
                    <span className="h-0.5 w-3 bg-white/20" />
                    <span className="h-0.5 w-3 bg-white/20" />
                  </span>
                </div>
                <p
                  className="text-[clamp(0.75rem,1.8vh,1.25rem)] leading-tight font-medium text-white/90"
                  style={{ fontFamily: font.variable }}
                >
                  Less noise.
                  <br />
                  More possibility.
                </p>
                <span className="inline-flex items-center gap-1 self-start rounded bg-(--preview-color) px-2 py-1 text-[8px] font-medium text-(--preview-ink) transition-colors duration-500 [@media(max-height:650px)]:hidden">
                  Make space <ArrowUpRight className="size-2" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.2, ease: EASE }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <fieldset className="flex items-center gap-0.5">
            <legend className="sr-only">Preview colour palette</legend>
            {LANDING_PALETTES.map((option, index) => (
              <button
                key={option.id}
                type="button"
                aria-label={`${option.label} palette`}
                aria-pressed={paletteIndex === index}
                onClick={() => {
                  setPaletteIndex(index);
                  setAnnouncement(`${option.label} palette selected.`);
                }}
                className="group grid size-10 place-items-center rounded-full transition-transform duration-150 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-400"
              >
                <span
                  className={cn(
                    'grid size-6 place-items-center rounded-full transition-[box-shadow] duration-200 group-hover:shadow-[0_0_0_4px_rgba(255,255,255,0.08)]',
                    paletteIndex === index &&
                      'ring-1 ring-white/70 ring-offset-[3px] ring-offset-[#080a10]',
                  )}
                  style={{ backgroundColor: option.primary }}
                >
                  {paletteIndex === index && (
                    <Check
                      className="size-3"
                      style={{ color: readableOn(option.primary) }}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>
            ))}
          </fieldset>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                const next = (fontIndex + 1) % FONTS.length;
                setFontIndex(next);
                setAnnouncement(`${FONTS[next].family} font selected.`);
              }}
              aria-label={`Change font. Current font: ${font.family}`}
              className={CONTROL}
            >
              <span className="text-sm" aria-hidden="true">
                Aa
              </span>
              <span>{font.label}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next = (symbolIndex + 1) % LOGO_SYMBOLS.length;
                setSymbolIndex(next);
                setAnnouncement(`${LOGO_SYMBOLS[next].label} symbol selected.`);
              }}
              aria-label={`Change symbol. Current symbol: ${symbol.label}`}
              className={CONTROL}
            >
              <Shuffle className="size-3" aria-hidden="true" />
              <span>Remix</span>
            </button>
          </div>
        </div>
        <p className="mt-1 text-[10px] text-white/55 [@media(max-height:650px)]:hidden">
          Go on. Make it feel like you.
        </p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </motion.div>
    </section>
  );
}
