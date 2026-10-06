'use client';

import { motion, useInView } from 'framer-motion';
import { Check, Copy, Mic } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { RampColor } from '@/lib/color';
import { BRAND_ICONS, iconSvg } from '@/lib/icon-set';
import { FONT_PAIRINGS, LOOK_PRESETS } from '@/lib/mock/brand';
import { cn } from '@/lib/utils';
import { useBrandTheme } from './brand-theme';
import {
  Accent,
  EASE,
  Reveal,
  Section,
  SectionHeading,
  SpotlightCard,
  usePrefersReducedMotion,
} from './primitives';

/** Advances an index every `ms` while `ref` is on screen; stays put for reduced motion. */
function useCycle(length: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), ms);
    return () => clearInterval(id);
  }, [inView, reduced, length, ms]);

  return [ref, index] as const;
}

function FeatureCard({
  title,
  description,
  visual,
  className,
  delay = 0,
}: {
  title: string;
  description: string;
  visual: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={cn('min-w-0', className)}>
      <SpotlightCard className="flex h-full flex-col">
        <div
          aria-hidden="true"
          className="relative flex h-72 items-center justify-center overflow-hidden border-b border-white/6 px-5 sm:px-8"
        >
          {visual}
        </div>
        <div className="flex flex-col gap-2 p-6 sm:p-8">
          <h3 className="font-display text-xl font-medium text-white">{title}</h3>
          <p className="text-[15px] leading-7 text-white/55">{description}</p>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}

const CHECKS = [
  { label: 'USPTO', detail: 'Clear in classes 9 & 42' },
  { label: 'EUIPO', detail: 'No live conflicts' },
  { label: 'inkline.dev', detail: 'Available' },
  { label: '@inkline', detail: 'Free on X and GitHub' },
  { label: 'Languages', detail: 'Clean in 12 languages' },
];

function ClearanceVisual() {
  return (
    <div className="w-full max-w-lg rounded-xl border border-white/8 bg-black/40 p-2">
      <div className="flex items-center justify-between px-3 py-2">
        <span className="font-display text-base font-medium text-white">Inkline</span>
        <span className="rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs text-emerald-300">
          Clear to use
        </span>
      </div>
      {CHECKS.map((c, i) => (
        <motion.div
          key={c.label}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.2 + i * 0.18, duration: 0.5, ease: EASE }}
          className="flex items-center gap-3 border-t border-white/5 px-3 py-2 text-sm"
        >
          <motion.span
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ delay: 0.45 + i * 0.18, type: 'spring', stiffness: 400, damping: 18 }}
            className="grid size-4.5 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"
          >
            <Check className="size-3" strokeWidth={3} />
          </motion.span>
          <span className="w-24 shrink-0 font-mono text-xs text-white/75 sm:w-28">{c.label}</span>
          <span className="truncate text-white/45">{c.detail}</span>
        </motion.div>
      ))}
    </div>
  );
}

const codeLines = (
  ramp: RampColor[],
  font: string,
): { indent?: boolean; parts: [string, string][] }[] => [
  {
    parts: [
      ['text-sky-300', ':root'],
      ['text-white/60', ' {'],
    ],
  },
  {
    indent: true,
    parts: [
      ['text-violet-300', '--primary'],
      ['text-white/60', ': '],
      ['text-amber-200', ramp[5].oklch],
      ['text-white/60', ';'],
    ],
  },
  {
    indent: true,
    parts: [
      ['text-violet-300', '--primary-200'],
      ['text-white/60', ': '],
      ['text-amber-200', ramp[2].oklch],
      ['text-white/60', ';'],
    ],
  },
  {
    indent: true,
    parts: [
      ['text-violet-300', '--radius'],
      ['text-white/60', ': '],
      ['text-amber-200', '0.875rem'],
      ['text-white/60', ';'],
    ],
  },
  {
    indent: true,
    parts: [
      ['text-violet-300', '--font-display'],
      ['text-white/60', ': '],
      ['text-emerald-300', `'${font}'`],
      ['text-white/60', ';'],
    ],
  },
  { parts: [['text-white/60', '}']] },
  {
    parts: [
      ['text-sky-300', '.dark'],
      ['text-white/60', ' {'],
    ],
  },
  {
    indent: true,
    parts: [
      ['text-violet-300', '--primary'],
      ['text-white/60', ': '],
      ['text-amber-200', ramp[4].oklch],
      ['text-white/60', ';'],
    ],
  },
  { parts: [['text-white/60', '}']] },
];

function ThemeVisual() {
  const { ramp, fontId } = useBrandTheme();
  const font = FONT_PAIRINGS.find((f) => f.id === fontId)?.displayFamily ?? 'Space Grotesk';
  const code = codeLines(ramp, font);
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border border-white/8 bg-black/50">
      <div className="flex items-center justify-between border-b border-white/6 px-4 py-2.5">
        <span className="font-mono text-xs text-white/50">theme/globals.css</span>
        <span className="flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 text-[11px] text-white/60">
          <Copy className="size-3" aria-hidden="true" /> Copy
        </span>
      </div>
      <pre className="overflow-hidden px-4 py-3 font-mono text-[11.5px] leading-[1.7] sm:text-xs">
        {code.map((line, i) => (
          <motion.div
            // biome-ignore lint/suspicious/noArrayIndexKey: static code lines never reorder
            key={i}
            initial={{ opacity: 0, x: -6 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ delay: 0.15 + i * 0.09, duration: 0.4, ease: EASE }}
            className={cn('whitespace-pre', line.indent && 'pl-4')}
          >
            {line.parts.map(([tone, text], j) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static token list
              <span key={j} className={tone}>
                {text}
              </span>
            ))}
          </motion.div>
        ))}
      </pre>
    </div>
  );
}

const ICON_LOOKS = LOOK_PRESETS.filter((l) => l.id !== 'compact');

function IconsVisual() {
  const [ref, index] = useCycle(ICON_LOOKS.length, 2200);
  const look = ICON_LOOKS[index];
  return (
    <div ref={ref} className="flex w-full flex-col items-center gap-5">
      <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
        {BRAND_ICONS.map((icon) => (
          <span
            key={icon.name}
            className="grid size-10 place-items-center border border-white/8 bg-white/3 text-white/80 transition-[border-radius] duration-500 sm:size-11"
            style={{ borderRadius: `${Math.max(look.radius, 0.15)}rem` }}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG built from our static icon paths
            dangerouslySetInnerHTML={{ __html: iconSvg(icon, look, 'currentColor', 20) }}
          />
        ))}
      </div>
      <span className="rounded-full border border-white/8 bg-white/3 px-3 py-1 text-xs text-white/60">
        Look: <span className="text-white">{look.label}</span> · stroke {look.iconStroke}
      </span>
    </div>
  );
}

function VoiceVisual() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="ml-auto rounded-xl rounded-br-sm bg-white/6 px-3.5 py-2 text-sm text-white/80">
        Make the logo bolder, keep the blue
      </div>
      <div className="flex items-center gap-2 self-start rounded-xl rounded-bl-sm border border-brand-400/20 bg-brand-500/10 px-3.5 py-2 text-sm text-brand-400">
        <Check className="size-3.5 text-brand-400" aria-hidden="true" /> Logo weight 700 → 800
      </div>
      <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-2 pl-3">
        <span className="grid size-8 place-items-center rounded-full bg-red-500/15 text-red-300">
          <Mic className="size-4" aria-hidden="true" />
        </span>
        <div className="flex h-6 flex-1 items-center gap-[3px]" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: decorative bars
              key={i}
              className="h-full w-[3px] origin-center rounded-full bg-brand-300/70"
              style={{
                animation: `voice-wave ${0.9 + (i % 5) * 0.17}s ease-in-out ${(i % 7) * 0.08}s infinite`,
              }}
            />
          ))}
        </div>
        <span className="pr-2 font-mono text-xs text-white/40">0:04</span>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <Section id="features">
      <SectionHeading
        index="03"
        eyebrow="Features"
        title={
          <>
            Everything a brand needs, <Accent>nothing it doesn&rsquo;t</Accent>
          </>
        }
        description="Deszyn is a chat-first studio for the parts of a product developers usually fake: the name, the logo, the colours and the theme."
      />
      <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 lg:mt-20 lg:grid-cols-6 lg:gap-5">
        <FeatureCard
          className="md:col-span-2 lg:col-span-4"
          title="Names you can actually own"
          description="Every suggestion is screened against USPTO and EUIPO, checked for domains and handles, and read for bad meanings in other languages."
          visual={<ClearanceVisual />}
        />
        <FeatureCard
          className="lg:col-span-2"
          delay={0.1}
          title="Icons that match your look"
          description="A starter icon set drawn to your stroke and corner style, exported as typed React components."
          visual={<IconsVisual />}
        />
        <FeatureCard
          className="lg:col-span-3"
          title="A theme you paste straight into shadcn"
          description="Light and dark tokens, colour ramps, radius, shadows and a type scale, written as Tailwind v4 CSS."
          visual={<ThemeVisual />}
        />
        <FeatureCard
          className="lg:col-span-3"
          delay={0.1}
          title="Just say what you want"
          description="Type or dictate changes in plain words. The studio edits the spec and re-renders in place."
          visual={<VoiceVisual />}
        />
      </div>
    </Section>
  );
}
