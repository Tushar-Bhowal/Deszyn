'use client';

import { MotionConfig } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AuthBrandCanvas } from './AuthBrandCanvas';

export function AuthLeftPanel({ children }: { children?: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <aside className="relative z-10 hidden h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-y-[clamp(1rem,2.5vh,2rem)] overflow-hidden border-r border-white/8 bg-[#080a10] px-[clamp(1.5rem,3vw,3.5rem)] py-[clamp(1rem,2.5vh,2rem)] lg:grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,color-mix(in_oklab,var(--brand-cta)_18%,transparent),transparent_60%),radial-gradient(rgba(255,255,255,0.08)_0.6px,transparent_0.6px)] [background-size:auto,24px_24px] mask-[linear-gradient(black,rgba(0,0,0,0.3))]"
        />
        <header className="relative flex shrink-0 items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-10 shrink-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
          >
            <Image
              src="/logo.png"
              alt=""
              width={32}
              height={34}
              priority
              className="h-8 w-auto shrink-0 object-contain"
            />
            <span className="font-display text-[22px] leading-none font-semibold tracking-[-0.035em] text-white">
              Deszyn
            </span>
          </Link>
          <span className="inline-flex h-7 shrink-0 items-center rounded-lg border border-white/10 bg-white/3 px-2.5 text-[10px] leading-none font-medium tracking-[0.01em] text-white/60">
            Made for makers
          </span>
        </header>
        <div className="relative min-h-0">
          <AuthBrandCanvas />
        </div>
        {children && (
          <div className="relative border-t border-white/8 pt-3 [@media(max-height:650px)]:hidden">
            {children}
          </div>
        )}
      </aside>
    </MotionConfig>
  );
}
