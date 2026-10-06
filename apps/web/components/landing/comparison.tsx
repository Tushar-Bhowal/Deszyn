import { Check, X } from 'lucide-react';
import Image from 'next/image';
import { Accent, Reveal, Section, SectionHeading } from './primitives';

const USUAL = [
  'Hours on Dribbble looking for a direction',
  'A template that almost fits your product',
  'CSS variables tuned by hand at 2am',
  'A logo generator with no trademark check',
  'Colours that quietly fail contrast',
  'Assets scattered across six tools',
];

const DESZYN = [
  'A direction from one sentence',
  'Names screened against USPTO, EUIPO and domains',
  'Logos you edit, not regenerate',
  'OKLCH palettes with WCAG fixes built in',
  'A shadcn and Tailwind v4 theme you paste in',
  'One zip: logos, favicons, icons and theme',
];

export function Comparison() {
  return (
    <Section id="compare">
      <SectionHeading
        index="06"
        eyebrow="Why Deszyn"
        title={
          <>
            Skip the week where <Accent>design stalls the build</Accent>
          </>
        }
      />
      <div className="mx-auto mt-16 grid max-w-5xl gap-4 md:grid-cols-2 lg:mt-20 lg:gap-5">
        <Reveal className="rounded-xl border border-white/8 bg-white/[0.015] p-2">
          <h3 className="px-5 pt-5 pb-4 font-display text-lg font-medium text-white/60">
            The usual way
          </h3>
          <ul className="rounded-xl border border-white/6 bg-black/30">
            {USUAL.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-b border-white/5 px-5 py-4 text-[15px] text-white/45 last:border-b-0"
              >
                <X className="size-4 shrink-0 text-white/30" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal
          delay={0.12}
          className="relative overflow-hidden rounded-xl border border-brand-400/25 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand-600)_22%,transparent)_0%,rgba(10,12,20,0.6)_45%)] p-2 shadow-[0_30px_80px_-30px_color-mix(in_oklab,var(--brand-600)_60%,transparent)]"
        >
          <div
            aria-hidden="true"
            className="absolute -top-6 right-0 h-28 w-2/3 bg-[radial-gradient(color-mix(in_oklab,var(--brand-300)_50%,transparent)_1px,transparent_1px)] bg-size-[12px_12px] mask-l-from-0% mask-l-to-100% opacity-60"
          />
          <h3 className="relative flex items-center gap-2.5 px-5 pt-5 pb-4 font-display text-lg font-medium text-white">
            <Image src="/logo.png" alt="" width={24} height={24} className="size-6" />
            With Deszyn
          </h3>
          <ul className="relative rounded-xl border border-white/8 bg-[#0a0c14]/90">
            {DESZYN.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-b border-white/5 px-5 py-4 text-[15px] text-white/85 last:border-b-0"
              >
                <span className="grid size-4.5 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-400">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
