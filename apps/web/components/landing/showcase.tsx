'use client';

import { Marquee } from '@/components/ui/marquee';
import { buildRamp } from '@/lib/color';
import { type DemoBrand, SHOWCASE_BRANDS } from './demo-brands';
import { Accent, LiveLogo, Reveal, Section, SectionHeading } from './primitives';

const STRIP_STEPS = [2, 4, 5, 7, 9];

const CARDS = SHOWCASE_BRANDS.map((brand) => {
  const ramp = buildRamp(brand.spec.primary);
  return { brand, strip: STRIP_STEPS.map((i) => ramp[i].hex) };
});

function BrandCard({ brand, strip }: { brand: DemoBrand; strip: string[] }) {
  const [display, body] = brand.fonts;
  return (
    <article className="w-[280px] shrink-0 overflow-hidden rounded-xl border border-white/8 bg-[#0b0c11] sm:w-[320px]">
      <div
        className="grid h-40 place-items-center border-b border-white/6"
        style={{
          background: `radial-gradient(70% 90% at 50% 110%, ${brand.spec.primary}33, transparent 70%)`,
        }}
      >
        <LiveLogo spec={brand.spec} layout="horizontal" className="h-11" />
      </div>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-base font-medium text-white">{brand.spec.text}</h3>
          <span className="truncate text-xs text-white/40">{brand.category}</span>
        </div>
        <div className="flex h-5 overflow-hidden rounded-md">
          {strip.map((hex) => (
            <span key={hex} className="flex-1" style={{ background: hex }} />
          ))}
        </div>
        <p className="text-xs text-white/45">
          {display}
          {display !== body && <span className="text-white/25"> / {body}</span>}
        </p>
      </div>
    </article>
  );
}

export function Showcase() {
  const half = Math.ceil(CARDS.length / 2);
  const rows = [CARDS.slice(0, half), CARDS.slice(half)];

  return (
    <Section id="showcase" innerClassName="px-0 sm:px-0 lg:px-0">
      <div className="px-4 sm:px-8 lg:px-12">
        <SectionHeading
          index="04"
          eyebrow="Showcase"
          title={
            <>
              One sentence in, <Accent>a whole identity out</Accent>
            </>
          }
          description="Example kits from the studio. Each logo here is drawn live from its spec by the same renderer you edit with."
        />
      </div>
      <Reveal className="mt-16 flex flex-col gap-4 mask-x-from-85% mask-x-to-100% lg:mt-20">
        {rows.map((row, i) => (
          <Marquee
            // biome-ignore lint/suspicious/noArrayIndexKey: two fixed rows
            key={i}
            reverse={i === 1}
            pauseOnHover
            repeat={3}
            className="[--duration:70s] [--gap:1rem]"
          >
            {row.map(({ brand, strip }) => (
              <BrandCard key={brand.spec.text} brand={brand} strip={strip} />
            ))}
          </Marquee>
        ))}
      </Reveal>
    </Section>
  );
}
