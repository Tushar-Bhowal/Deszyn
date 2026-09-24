import { AlertTriangle, Check, X } from 'lucide-react';

import type { NameCandidate, TrademarkStatus } from '@/lib/contracts';
import { cn } from '@/lib/utils';

const OFFICE_STATUS: Record<TrademarkStatus, { label: string; className: string }> = {
  safe: { label: 'Clear', className: 'text-emerald-300' },
  crowded: { label: 'Similar marks', className: 'text-amber-200' },
  conflict: { label: 'Conflict', className: 'text-red-300' },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h4 className="text-[0.64rem] font-medium tracking-wide text-neutral-500 uppercase">
        {title}
      </h4>
      {children}
    </section>
  );
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <Check className="size-3 shrink-0 text-emerald-400" aria-label="OK" />
  ) : (
    <X className="size-3 shrink-0 text-red-400" aria-label="Problem" />
  );
}

export function NameClearanceReport({ candidate }: { candidate: NameCandidate }) {
  const { trademarks, socials, languages, spellingWarning } = candidate.clearance;
  const taken = candidate.domains.filter((d) => d.status === 'taken').length;

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.02] p-3 text-left text-[0.72rem] leading-relaxed text-neutral-300">
      {spellingWarning && (
        <p className="flex gap-2 rounded-md border border-amber-500/20 bg-amber-500/[0.06] p-2 text-amber-100">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-amber-300" />
          <span className="text-pretty">{spellingWarning}</span>
        </p>
      )}

      <Section title="Trademarks · software & finance classes">
        {trademarks.map((tm) => (
          <div key={tm.office} className="flex flex-col gap-0.5">
            <span className="flex items-center justify-between gap-2">
              <span className="font-medium text-neutral-200">{tm.office}</span>
              <span className={OFFICE_STATUS[tm.status].className}>
                {OFFICE_STATUS[tm.status].label}
              </span>
            </span>
            {tm.matches.length > 0 && (
              <ul className="flex flex-col gap-0.5 font-mono text-[0.68rem] text-neutral-400">
                {tm.matches.map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </Section>

      <Section title="Domains">
        <p className="text-neutral-400">
          {taken === 0
            ? 'Every checked extension is open.'
            : `${taken} of ${candidate.domains.length} checked extensions are taken — see the pills above.`}
        </p>
      </Section>

      <Section title="Social handles">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
          {socials.map((s) => (
            <li key={s.platform} className="flex items-center gap-1.5">
              <Mark ok={s.available} />
              <span className="text-neutral-400">{s.platform}</span>
              <span
                className={cn(
                  'truncate font-mono text-[0.68rem]',
                  s.available ? 'text-neutral-200' : 'text-neutral-500 line-through',
                )}
              >
                {s.handle}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Meaning in other languages">
        <ul className="flex flex-col gap-1">
          {languages.map((l) => (
            <li key={l.language} className="flex gap-1.5">
              <span className="mt-1">
                <Mark ok={l.ok} />
              </span>
              <span>
                <span className="text-neutral-200">{l.language}</span>
                <span className="text-neutral-400"> — {l.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <p className="border-white/[0.06] border-t pt-2 text-[0.66rem] text-neutral-500">
        A first screen, not legal advice. Trademark rights also come from unregistered use — have a
        lawyer run a full clearance before you file or spend on the brand.
      </p>
    </div>
  );
}
