'use client';

import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { LightBeamButton } from '@/components/ui/light-beam-button';
import { TimelineAnimation } from '@/components/ui/timeline-animation';
import HeroBackground from './hero-background';
import { HeroDemo } from './hero-demo';

const heroCopyVariants: Variants = {
  hidden: {
    filter: 'blur(18px)',
    opacity: 0,
    y: 40,
  },
  visible: (i: number) => ({
    filter: 'blur(0px)',
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.2 + i * 0.5,
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export function Hero() {
  const router = useRouter();
  const timelineRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={timelineRef}
      aria-labelledby="hero-heading"
      className="relative min-h-screen overflow-hidden"
    >
      <HeroBackground />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 bg-repeat opacity-[0.03]"
        style={{ backgroundImage: "url('/noise.gif')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-2 h-48 bg-linear-to-b from-transparent to-background"
      />

      <div className="relative z-10">
        <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-4 pt-28 pb-10 sm:w-[calc(100%-4rem)] sm:px-6 sm:pt-36 sm:pb-14 lg:px-10 lg:pt-40 lg:pb-16">
          <TimelineAnimation
            animationNum={0}
            customVariants={heroCopyVariants}
            timelineRef={timelineRef}
            className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-6 sm:mb-10 sm:text-sm lg:mb-12"
          >
            <span className="font-medium text-white">New</span>
            <span className="text-white/65">Brand studio is live · Design studio is next</span>
          </TimelineAnimation>

          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-end lg:gap-10">
            <TimelineAnimation
              as="h1"
              id="hero-heading"
              animationNum={1}
              customVariants={heroCopyVariants}
              timelineRef={timelineRef}
              className="min-w-0 text-balance font-display text-[clamp(2.5rem,6vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.045em] text-white lg:col-span-7 lg:text-[clamp(3rem,4.6vw,4.5rem)]"
            >
              Give your next project
              <br />
              an identity.
            </TimelineAnimation>

            <div className="flex min-w-0 flex-col gap-6 lg:col-span-5 lg:pb-1">
              <TimelineAnimation
                as="p"
                animationNum={2}
                customVariants={heroCopyVariants}
                timelineRef={timelineRef}
                className="max-w-md text-pretty text-base leading-relaxed text-white/65 sm:text-lg sm:leading-8"
              >
                A name, an editable logo, and a ready-to-use theme for your React app.
              </TimelineAnimation>

              <TimelineAnimation
                animationNum={3}
                customVariants={heroCopyVariants}
                timelineRef={timelineRef}
                className="flex flex-wrap items-center gap-3"
              >
                <LightBeamButton
                  onClick={() => router.push('/auth?type=signup')}
                  className="min-h-12 px-5"
                >
                  Create your identity <ArrowUpRight size={15} />
                </LightBeamButton>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/12 bg-[linear-gradient(180deg,rgba(13,13,18,0.98)_0%,rgba(8,8,12,0.98)_100%)] px-5 text-sm font-semibold text-white/80 transition-colors duration-300 hover:text-white"
                >
                  How It Works
                </motion.button>
              </TimelineAnimation>
            </div>
          </div>
        </div>

        <div className="mx-auto w-[calc(100%-2rem)] max-w-7xl px-4 pb-16 sm:w-[calc(100%-4rem)] sm:px-6 sm:pb-24 lg:px-10">
          <div className="relative isolate overflow-hidden rounded-xl border border-white/10 bg-[#0b0c11] p-3 pt-6 pb-6 sm:p-6 sm:pt-10 sm:pb-8 lg:p-10 lg:pt-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-1 bg-[linear-gradient(120deg,var(--brand-800)_0%,var(--brand-600)_50%,var(--brand-400)_100%)] mask-b-from-20% mask-b-to-95%"
            />
            <TimelineAnimation animationNum={4} timelineRef={timelineRef} className="relative">
              <HeroDemo />
            </TimelineAnimation>
          </div>
        </div>
      </div>
    </section>
  );
}
