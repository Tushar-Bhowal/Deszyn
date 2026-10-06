'use client';

import { ArrowUpRight, Code2, Link2, PanelsTopLeft, Pipette } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { LightBeamButton } from '@/components/ui/light-beam-button';
import { Accent, Reveal, Section, SectionHeading } from './primitives';

const NODES = [
  { label: 'Paste a URL', icon: Link2, x: 18, y: 16 },
  { label: 'Extract tokens', icon: Pipette, x: 82, y: 16 },
  { label: 'Approve sections', icon: PanelsTopLeft, x: 18, y: 84 },
  { label: 'Export React', icon: Code2, x: 82, y: 84 },
];

const POINTS = [
  'Point it at any page, including your client’s current site',
  'It pulls out colours, type, spacing and radius as tokens',
  'Redesigns one section at a time; you approve each one',
  'Exports React components, globals.css and tokens as a zip',
];

function Hub() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full"
        preserveAspectRatio="none"
      >
        {NODES.map((n) => (
          <line
            key={n.label}
            x1="50"
            y1="50"
            x2={n.x}
            y2={n.y}
            stroke="url(#hub-line)"
            strokeWidth="0.35"
            strokeDasharray="1.2 1.6"
            className="animate-[dash-flow_1.6s_linear_infinite]"
          />
        ))}
        <defs>
          <linearGradient id="hub-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand-300)" stopOpacity="0.7" />
            <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0.3" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute top-1/2 left-1/2 grid size-32 -translate-1/2 place-items-center">
        <span className="absolute inset-0 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full border border-brand-400/30" />
        <span className="absolute inset-3 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--brand-600)_45%,transparent),transparent_70%)]" />
        <span className="relative grid size-20 place-items-center rounded-xl border border-white/15 bg-[#0d1020] shadow-[0_0_60px_color-mix(in_oklab,var(--brand-600)_55%,transparent),inset_0_1px_0_rgba(255,255,255,0.12)]">
          <Image src="/logo.png" alt="" width={40} height={40} className="size-10" />
        </span>
      </div>

      {NODES.map((n) => (
        <div
          key={n.label}
          className="absolute flex -translate-1/2 flex-col items-center gap-2"
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
        >
          <span className="grid size-12 place-items-center rounded-xl border border-white/10 bg-[#0d0f16] text-brand-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <n.icon className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xs whitespace-nowrap text-white/60">{n.label}</span>
        </div>
      ))}
    </div>
  );
}

export function DesignStudio() {
  const router = useRouter();
  return (
    <Section id="design-studio">
      <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col gap-8">
          <SectionHeading
            index="05"
            align="left"
            eyebrow={
              <span className="flex items-center gap-2">
                Design studio
                <span className="rounded-full border border-amber-300/25 whitespace-nowrap bg-amber-300/10 px-2 py-0.5 text-[11px] text-amber-200">
                  Coming soon
                </span>
              </span>
            }
            title={
              <>
                Next up: <Accent>paste a URL, get a design system</Accent>
              </>
            }
            description="The brand is step one. The Design studio turns it, or any site you point it at, into production React."
          />
          <Reveal delay={0.1}>
            <ul className="flex flex-col gap-3">
              {POINTS.map((p, i) => (
                <li key={p} className="flex gap-3 text-[15px] text-white/70">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md bg-white/5 font-mono text-[10px] text-brand-400">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.2}>
            <LightBeamButton tone="dark" onClick={() => router.push('/auth?type=signup')}>
              Join the waitlist <ArrowUpRight size={15} />
            </LightBeamButton>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="flex flex-col gap-6">
          <Hub />
          <div className="mx-auto flex w-full max-w-md items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-1.5 pl-4">
            <Link2 className="size-4 shrink-0 text-white/35" aria-hidden="true" />
            <span className="truncate font-mono text-sm text-white/55">yourclient.com/pricing</span>
            <span className="ml-auto rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs whitespace-nowrap text-white/45">
              Redesign · Soon
            </span>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
