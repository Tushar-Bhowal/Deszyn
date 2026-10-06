'use client';

import { ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LightBeamButton } from '@/components/ui/light-beam-button';
import { Accent, Reveal } from './primitives';

export function FinalCta() {
  const router = useRouter();
  return (
    <section
      id="get-started"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[85%] bg-[radial-gradient(45%_70%_at_18%_100%,color-mix(in_oklab,var(--brand-600)_55%,transparent),transparent_70%),radial-gradient(45%_70%_at_82%_100%,color-mix(in_oklab,var(--brand-700)_40%,transparent),transparent_70%),radial-gradient(35%_45%_at_50%_100%,color-mix(in_oklab,var(--brand-300)_35%,transparent),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[url('/noise.gif')] bg-repeat opacity-[0.035] mask-t-from-40% mask-t-to-90%"
      />
      <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center gap-7 px-6 py-32 text-center md:py-44">
        <span
          aria-hidden="true"
          className="size-16 rounded-full bg-[radial-gradient(circle_at_30%_25%,var(--brand-200)_0%,var(--brand-500)_35%,var(--brand-900)_70%,var(--brand-950)_100%)] shadow-[0_0_60px_color-mix(in_oklab,var(--brand-500)_60%,transparent),inset_-6px_-8px_16px_rgba(0,0,0,0.5)]"
        />
        <h2 className="text-balance font-display text-4xl leading-[1.05] font-medium tracking-tight text-white sm:text-5xl lg:text-6xl">
          Your brand, <Accent>before your first commit</Accent>
        </h2>
        <p className="max-w-xl text-lg leading-8 text-white/65">
          Describe what you are building and leave with a name, a logo and a theme you can ship
          today. Free while in beta.
        </p>
        <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row">
          <LightBeamButton onClick={() => router.push('/auth?type=signup')}>
            Get started free <ArrowUpRight size={15} />
          </LightBeamButton>
          <LightBeamButton
            tone="dark"
            onClick={() =>
              document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            See how it works
          </LightBeamButton>
        </div>
      </Reveal>
    </section>
  );
}
