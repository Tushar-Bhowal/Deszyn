import { Check } from 'lucide-react';

import type { FontPairing, LookPreset, LookPresetId } from '@/lib/contracts';
import { LOOK_PRESETS } from '@/lib/mock/brand';
import { shadowOf, typeScale } from '@/lib/theme-export';
import { cn } from '@/lib/utils';

function LookSwatch({ look, primary }: { look: LookPreset; primary: string }) {
  const radius = `${look.radius}rem`;
  return (
    <div
      className="flex flex-col gap-2 border border-black/10 bg-white p-3"
      style={{ borderRadius: radius, boxShadow: shadowOf(look).md }}
    >
      <span className="h-1.5 w-2/3 rounded-full bg-neutral-300" />
      <span className="h-1.5 w-1/2 rounded-full bg-neutral-200" />
      <span
        className="mt-1 self-start px-3 py-1 text-[0.6rem] font-semibold text-white"
        style={{ background: primary, borderRadius: `calc(${radius} * 0.8)` }}
      >
        Button
      </span>
    </div>
  );
}

export function LookPicker({
  value,
  onChange,
  primary,
  pairing,
}: {
  value: LookPresetId;
  onChange: (id: LookPresetId) => void;
  primary: string;
  pairing: FontPairing;
}) {
  const current = LOOK_PRESETS.find((l) => l.id === value) ?? LOOK_PRESETS[0];
  const scale = typeScale(current);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs text-neutral-500">
        Colours alone don&apos;t make a brand — default radius, shadows and spacing are why so many
        apps look the same. Pick a look; it goes into your theme file.
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        {LOOK_PRESETS.map((look) => {
          const active = look.id === value;
          return (
            <button
              key={look.id}
              type="button"
              onClick={() => onChange(look.id)}
              aria-pressed={active}
              className={cn(
                'flex flex-col gap-3 rounded-xl border p-3 text-left transition-colors',
                active
                  ? 'border-[#4f7bff] bg-[#101a33]'
                  : 'border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04]',
              )}
            >
              <div className="rounded-lg bg-neutral-100 p-3">
                <LookSwatch look={look} primary={primary} />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-sm font-medium text-neutral-100">{look.label}</span>
                  <p className="text-xs text-neutral-400">{look.description}</p>
                </div>
                {active && <Check className="size-4 shrink-0 text-[#6f9bff]" />}
              </div>
            </button>
          );
        })}
      </div>

      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-neutral-300">{current.label} tokens</h3>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { k: 'Radius', v: `${current.radius}rem` },
            { k: 'Spacing unit', v: `${current.spacing}rem` },
            { k: 'Shadows', v: current.shadow },
            { k: 'Type ratio', v: `×${current.typeRatio}` },
          ].map((row) => (
            <div key={row.k} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
              <dt className="text-[0.66rem] text-neutral-500">{row.k}</dt>
              <dd className="font-mono text-xs text-neutral-200 capitalize">{row.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-1 overflow-hidden">
        <h3 className="text-sm font-medium text-neutral-300">Type scale</h3>
        {scale
          .slice()
          .reverse()
          .map((step) => (
            <div key={step.name} className="flex items-baseline gap-3">
              <span className="w-10 shrink-0 font-mono text-[0.66rem] text-neutral-500">
                {step.name}
              </span>
              <span
                className="truncate leading-tight text-neutral-100"
                style={{
                  fontSize: `${step.rem}rem`,
                  fontFamily: step.rem >= 1.25 ? pairing.displayVar : pairing.bodyVar,
                }}
              >
                Brand clarity
              </span>
            </div>
          ))}
      </section>
    </div>
  );
}
