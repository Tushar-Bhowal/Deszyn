'use client';

import { MotionConfig, motion } from 'framer-motion';
import { type ComponentProps, type ReactNode, useMemo, useSyncExternalStore } from 'react';
import type { LogoColorMode, LogoLayout, LogoSpec } from '@/lib/contracts';
import { renderAppIcon, renderIcon, renderLogo, renderOgImage } from '@/lib/logo';
import { cn } from '@/lib/utils';

export const EASE = [0.22, 1, 0.36, 1] as const;

const noopSubscribe = () => () => {};

/** False during SSR and hydration, true afterwards — for output that only the browser can compute. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Live media-query match; false on the server so hydration always starts from the same markup. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

function Cross({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('absolute z-2 size-2.75', className)}>
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-white/30" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-white/30" />
    </span>
  );
}

interface SectionProps extends ComponentProps<'section'> {
  innerClassName?: string;
}

/** Full-width hairline on top, crosshairs where it meets the page's vertical guides. */
export function Section({ id, className, innerClassName, children, ...props }: SectionProps) {
  return (
    <section
      id={id}
      className={cn('relative scroll-mt-20 border-t border-white/6', className)}
      {...props}
    >
      <div className="relative mx-auto w-[calc(100%-2rem)] max-w-7xl sm:w-[calc(100%-4rem)]">
        <Cross className="-top-1.5 -left-1.5" />
        <Cross className="-top-1.5 -right-1.5" />
        <div className={cn('px-4 py-24 sm:px-8 md:py-32 lg:px-12', innerClassName)}>{children}</div>
      </div>
    </section>
  );
}

export function Eyebrow({
  index,
  children,
  className,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-white/50 uppercase',
        className,
      )}
    >
      {index && <span className="text-brand-400">{index}</span>}
      <span className="h-px w-8 bg-white/20" />
      <span className="whitespace-nowrap">{children}</span>
    </div>
  );
}

/** Blueprint corner marks framing a panel. */
export function Brackets({ className }: { className?: string }) {
  const corner = 'absolute size-3 border-brand-300/50';
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute -inset-2.5 z-10', className)}
    >
      <span className={cn(corner, 'top-0 left-0 border-t border-l')} />
      <span className={cn(corner, 'top-0 right-0 border-t border-r')} />
      <span className={cn(corner, 'bottom-0 left-0 border-b border-l')} />
      <span className={cn(corner, 'right-0 bottom-0 border-r border-b')} />
    </span>
  );
}

interface SectionHeadingProps {
  index?: string;
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  const centered = align === 'center';
  return (
    <Reveal
      className={cn(
        'flex flex-col gap-5',
        centered ? 'mx-auto max-w-3xl items-center text-center' : 'items-start',
        className,
      )}
    >
      <Eyebrow index={index}>{eyebrow}</Eyebrow>
      <h2 className="text-balance font-display text-4xl leading-[1.05] font-medium tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
        {title}
      </h2>
      {description && (
        <p className={cn('text-pretty text-lg leading-8 text-white/60', centered && 'max-w-2xl')}>
          {description}
        </p>
      )}
    </Reveal>
  );
}

/** Muted second half of a two-tone section title. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="text-white/45">{children}</span>;
}

interface RevealProps extends ComponentProps<typeof motion.div> {
  delay?: number;
  y?: number;
}

export function Reveal({ delay = 0, y = 28, transition, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.85, delay, ease: EASE, ...transition }}
      {...props}
    />
  );
}

/** Card whose border and surface light up under the cursor. Position lives in CSS vars, so no re-renders. */
export function SpotlightCard({
  className,
  children,
  onPointerMove,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
        onPointerMove?.(e);
      }}
      className={cn(
        'group/spot relative isolate overflow-hidden rounded-xl border border-white/8',
        'bg-[linear-gradient(180deg,rgba(18,20,28,0.9)_0%,rgba(10,11,15,0.95)_100%)]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-1 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background:
            'radial-gradient(480px circle at var(--spot-x, 50%) var(--spot-y, 0px), color-mix(in oklab, var(--brand-500) 10%, transparent), transparent 60%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] p-px opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background:
            'radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 0px), color-mix(in oklab, var(--brand-300) 55%, transparent), transparent 60%)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {children}
    </div>
  );
}

interface LiveLogoProps {
  spec: LogoSpec;
  layout?: LogoLayout;
  mode?: LogoColorMode;
  /** Render one of the kit's derived assets instead of a logo layout. */
  asset?: 'app-icon' | 'favicon' | 'og';
  className?: string;
}

const OG_SURFACE = '#0A0A0B';

/** A logo rendered by the real spec renderer. It measures text with canvas, so it renders after mount. */
export function LiveLogo({
  spec,
  layout = 'horizontal',
  mode = 'color',
  asset,
  className,
}: LiveLogoProps) {
  const mounted = useMounted();
  const svg = useMemo(() => {
    if (!mounted) return '';
    if (asset === 'app-icon') return renderAppIcon(spec);
    if (asset === 'favicon') return renderIcon(spec, 32);
    if (asset === 'og') return renderOgImage(spec, OG_SURFACE);
    return renderLogo(spec, layout, mode);
  }, [mounted, spec, layout, mode, asset]);
  return (
    <span
      role="img"
      aria-label={`${spec.text} ${asset ?? 'logo'}`}
      className={cn('inline-flex [&>svg]:h-full [&>svg]:w-auto', className)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG comes from our own renderer, which escapes all text
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
