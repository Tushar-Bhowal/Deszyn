'use client';

import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, Check, Download, Lock, Mic, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FONT_PAIRINGS } from '@/lib/mock/brand';
import { cn } from '@/lib/utils';
import { useBrandTheme } from './brand-theme';
import { HERO_BRAND } from './demo-brands';
import { Brackets, EASE, LiveLogo, usePrefersReducedMotion } from './primitives';

const PROMPT = 'An AI notes app for developers. Calm, focused, a little nerdy.';

const NAMES = [
  { name: 'Inkline', domain: 'inkline.dev', mark: 'USPTO clear', clear: true },
  { name: 'Marginal', domain: 'marginal.so', mark: 'Crowded', clear: false },
  { name: 'Quillstack', domain: 'quillstack.io', mark: 'USPTO clear', clear: true },
];

// 0 typing → 1 sent → 2 names → 3 picked → 4 logo → 5 palette → 6 type → 7 kit ready
const LAST = 7;
const HOLD_MS = [0, 1100, 1700, 1100, 1300, 1300, 1000, 4200];

export function HeroDemo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const { ramp, logo, fontId } = useBrandTheme();
  const spec = { ...HERO_BRAND.spec, ...logo };
  const fonts = FONT_PAIRINGS.find((f) => f.id === fontId) ?? FONT_PAIRINGS[0];
  const inView = useInView(frameRef, { amount: 0.25 });
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    if (step === 0) {
      const done = chars >= PROMPT.length;
      const t = setTimeout(() => (done ? setStep(1) : setChars((c) => c + 1)), done ? 450 : 28);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      if (step === LAST) {
        setChars(0);
        setStep(0);
      } else {
        setStep(step + 1);
      }
    }, HOLD_MS[step]);
    return () => clearTimeout(t);
  }, [step, chars, inView, reduced]);

  const s = reduced ? LAST : step;
  const typed = reduced ? '' : PROMPT.slice(0, chars);

  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'start 0.3'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);

  return (
    <div ref={frameRef} className="relative mx-auto w-full max-w-6xl perspective-[1600px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -top-16 bottom-0 -z-1 rounded-[50%] bg-[radial-gradient(60%_50%_at_50%_30%,color-mix(in_oklab,var(--brand-600)_45%,transparent),transparent_70%)] blur-2xl"
      />
      <Brackets className="-inset-3" />
      <motion.div
        style={{
          rotateX: reduced ? 0 : rotateX,
          scale: reduced ? 1 : scale,
          transformOrigin: '50% 0%',
        }}
        className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0b10]/95 shadow-[0_50px_120px_-30px_color-mix(in_oklab,var(--brand-600)_55%,transparent),inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-[12%] top-0 h-px bg-linear-to-r from-transparent via-brand-300 to-transparent"
        />

        <div className="flex items-center gap-3 border-b border-white/6 px-4 py-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
            <span className="size-2.5 rounded-full bg-white/15" />
          </div>
          <div className="mx-auto flex min-w-0 items-center gap-2 rounded-md border border-white/6 bg-white/3 px-3 py-1 text-xs text-white/45">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">deszyn.app/project/inkline</span>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/8 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Brand studio
          </span>
        </div>

        {/* Text alternative for the looping animation below. */}
        <p className="sr-only">
          Demo: a developer describes an AI notes app. Deszyn suggests three names with trademark
          and domain checks, the developer picks Inkline, and Deszyn builds its logo, colour
          palette, type pairing and a 28-file brand kit.
        </p>

        <div className="grid md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_340px]" aria-hidden="true">
          <div className="flex h-[400px] flex-col justify-end gap-4 overflow-hidden p-4 sm:h-[440px] sm:p-6">
            <AnimatePresence initial={false}>
              {s >= 1 && (
                <motion.div
                  key="prompt"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-brand-800/60 px-4 py-2.5 text-sm text-white/90 ring-1 ring-white/10"
                >
                  {PROMPT}
                </motion.div>
              )}

              {s === 1 && (
                <motion.div
                  key="working"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="flex items-center gap-2 text-sm text-white/50"
                >
                  <Sparkles className="size-4 animate-pulse text-brand-400" />
                  Checking USPTO, EUIPO and 40 domains…
                </motion.div>
              )}

              {s >= 2 && (
                <motion.div
                  key="names"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-2"
                >
                  <p className="text-sm text-white/60">
                    Three names that fit, checked before you fall for one:
                  </p>
                  {NAMES.map((n, i) => {
                    const picked = s >= 3 && i === 0;
                    return (
                      <motion.div
                        key={n.name}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: s >= 3 && !picked ? 0.45 : 1, y: 0 }}
                        transition={{ duration: 0.45, delay: s === 2 ? i * 0.15 : 0, ease: EASE }}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors duration-500',
                          picked
                            ? 'border-brand-400/50 bg-brand-500/10'
                            : 'border-white/8 bg-white/2',
                        )}
                      >
                        <span className="font-display text-[15px] font-medium text-white">
                          {n.name}
                        </span>
                        <span className="flex min-w-0 items-center gap-1.5 text-[11px]">
                          <span className="hidden truncate rounded-md bg-white/5 px-2 py-0.5 text-white/55 sm:inline">
                            {n.domain}
                          </span>
                          <span
                            className={cn(
                              'rounded-md px-2 py-0.5 whitespace-nowrap',
                              n.clear
                                ? 'bg-emerald-400/10 text-emerald-300'
                                : 'bg-amber-400/10 text-amber-300',
                            )}
                          >
                            {n.mark}
                          </span>
                          {picked && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="grid size-5 place-items-center rounded-full bg-brand-500 text-white"
                            >
                              <Check className="size-3" strokeWidth={3} />
                            </motion.span>
                          )}
                        </span>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/3 p-2 pl-4">
              <span className="min-w-0 flex-1 truncate text-sm text-white/85">
                {s === 0 ? (
                  <>
                    {typed}
                    <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-brand-300" />
                  </>
                ) : (
                  <span className="text-white/35">Ask for changes…</span>
                )}
              </span>
              <span className="grid size-8 place-items-center rounded-xl text-white/40">
                <Mic className="size-4" />
              </span>
              <span className="grid size-8 place-items-center rounded-xl bg-cta-primary text-white">
                <ArrowUp className="size-4" />
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/6 bg-white/[0.015] p-4 sm:p-5 md:border-t-0 md:border-l">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-white/50 uppercase">
                Brand kit
              </span>
              <span className="text-xs text-white/40 tabular-nums">{Math.max(0, s - 2)}/5</span>
            </div>

            <KitSlot label="Name" filled={s >= 3}>
              <span className="font-display text-lg font-medium text-white">Inkline</span>
            </KitSlot>

            <KitSlot label="Logo" filled={s >= 4} tall>
              <LiveLogo spec={spec} layout="horizontal" className="h-9" />
            </KitSlot>

            <KitSlot label="Palette" filled={s >= 5}>
              <div className="flex w-full gap-0.5">
                {ramp.map((c, i) => (
                  <motion.span
                    key={c.step}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: i * 0.035, duration: 0.4, ease: EASE }}
                    className="h-6 flex-1 origin-bottom first:rounded-l-md last:rounded-r-md"
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </KitSlot>

            <KitSlot label="Type" filled={s >= 6}>
              <span className="text-sm text-white/80">
                <span style={{ fontFamily: fonts.displayVar }}>{fonts.displayFamily}</span>
                <span className="text-white/30"> / </span>
                <span style={{ fontFamily: fonts.bodyVar }}>{fonts.bodyFamily}</span>
              </span>
            </KitSlot>

            <div className="mt-auto">
              <AnimatePresence mode="wait">
                {s >= LAST ? (
                  <motion.div
                    key="ready"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-between rounded-xl bg-cta-primary px-3.5 py-2.5 text-sm font-medium text-white shadow-[0_8px_30px_color-mix(in_oklab,var(--brand-600)_45%,transparent)]"
                  >
                    <span>brand-kit.zip · 28 files</span>
                    <Download className="size-4" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="pending"
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-sm text-white/30"
                  >
                    Export appears when the kit is ready
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      <div
        aria-hidden="true"
        className="mt-5 hidden font-mono text-[11px] text-white/40 md:grid md:grid-cols-[1fr_300px] lg:grid-cols-[1fr_340px]"
      >
        <Callout index="01">names screened on USPTO, EUIPO + 40 domains</Callout>
        <Callout index="02">logo = renderLogo(spec) · palette = buildRamp(hex)</Callout>
      </div>
    </div>
  );
}

function Callout({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <span className="flex items-start gap-2 px-5">
      <span className="mt-[-14px] h-4 w-px shrink-0 bg-brand-300/50" />
      <span>
        <span className="text-brand-400">{index}</span> · {children}
      </span>
    </span>
  );
}

function KitSlot({
  label,
  filled,
  tall,
  children,
}: {
  label: string;
  filled: boolean;
  tall?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-xl border p-3 transition-colors duration-500',
        filled ? 'border-white/10 bg-white/3' : 'border-dashed border-white/8',
      )}
    >
      <span className="text-[11px] text-white/40">{label}</span>
      <div className={cn('flex items-center', tall ? 'h-9' : 'h-7')}>
        <AnimatePresence mode="wait">
          {filled ? (
            <motion.div
              key="v"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex w-full items-center"
            >
              {children}
            </motion.div>
          ) : (
            <motion.span
              key="e"
              exit={{ opacity: 0 }}
              className="h-2 w-2/3 rounded-full bg-white/5"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
