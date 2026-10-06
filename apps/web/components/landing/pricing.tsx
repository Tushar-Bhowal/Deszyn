'use client';

import { ArrowUpRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BorderBeam } from '@/components/ui/border-beam';
import { LightBeamButton } from '@/components/ui/light-beam-button';
import { cn } from '@/lib/utils';
import { Accent, Reveal, Section, SectionHeading, usePrefersReducedMotion } from './primitives';

const PLANS = [
  {
    name: 'Beta',
    badge: 'Available now',
    price: 'Free',
    note: 'while Deszyn is in beta',
    cta: 'Start building free',
    featured: true,
    features: [
      'Full Brand studio: names, logos, palettes, type',
      'Trademark, domain and social handle checks',
      'Logo studio with every layout and variation',
      'shadcn / Tailwind v4 theme export',
      'Complete brand kit download',
    ],
  },
  {
    name: 'Pro',
    badge: 'Coming soon',
    price: 'Soon',
    note: 'pricing announced before launch',
    cta: 'Join the waitlist',
    featured: false,
    features: [
      'Everything in Beta',
      'Design studio: URL to design system',
      'Section-by-section redesigns, exported as React',
      'Higher generation limits',
      'Priority on new models and features',
    ],
  },
];

export function Pricing() {
  const router = useRouter();
  const reduced = usePrefersReducedMotion();
  return (
    <Section id="pricing" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-1 mx-auto h-[640px] max-w-5xl bg-[repeating-linear-gradient(90deg,transparent_0_90px,color-mix(in_oklab,var(--brand-600)_24%,transparent)_90px_130px,transparent_130px_200px)] mask-b-from-20% mask-b-to-100% blur-xl"
      />
      <SectionHeading
        index="07"
        eyebrow="Pricing"
        title={
          <>
            Free while we build it <Accent>with you</Accent>
          </>
        }
        description="Everything in the Brand studio is free during the beta. Pro arrives with the Design studio, and early users hear first."
      />
      <div className="mx-auto mt-16 grid max-w-4xl gap-5 md:grid-cols-2 lg:mt-20">
        {PLANS.map((plan, i) => (
          <Reveal
            key={plan.name}
            delay={i * 0.12}
            className={cn(
              'relative flex flex-col overflow-hidden rounded-xl border p-7 sm:p-8',
              plan.featured
                ? 'border-brand-400/30 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand-600)_20%,transparent)_0%,rgba(11,12,17,0.95)_55%)] shadow-[0_40px_100px_-40px_color-mix(in_oklab,var(--brand-600)_70%,transparent)]'
                : 'border-white/8 bg-[#0b0c11]',
            )}
          >
            {plan.featured && !reduced && (
              <BorderBeam
                size={120}
                duration={8}
                colorFrom="var(--brand-300)"
                colorTo="var(--brand-600)"
              />
            )}
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-lg font-medium text-white">{plan.name}</h3>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-xs',
                  plan.featured
                    ? 'bg-brand-500/20 text-brand-400'
                    : 'border border-amber-300/25 bg-amber-300/10 text-amber-200',
                )}
              >
                {plan.badge}
              </span>
            </div>
            <div className="mt-6 flex items-baseline gap-3">
              <span className="font-display text-5xl font-medium tracking-tight text-white">
                {plan.price}
              </span>
              <span className="text-sm text-white/45">{plan.note}</span>
            </div>
            <LightBeamButton
              tone={plan.featured ? 'primary' : 'dark'}
              onClick={() => router.push('/auth?type=signup')}
              className="mt-7 w-full"
            >
              {plan.cta} <ArrowUpRight size={15} />
            </LightBeamButton>
            <ul className="mt-8 flex flex-col gap-3.5 border-t border-white/8 pt-7">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[15px] text-white/70">
                  <Check
                    className={cn(
                      'mt-0.5 size-4 shrink-0',
                      plan.featured ? 'text-brand-400' : 'text-white/40',
                    )}
                    aria-hidden="true"
                  />
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
