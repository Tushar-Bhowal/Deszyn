import { Accent, Brackets, Reveal, Section, SectionHeading } from './primitives';

// Real commits from this repository's main branch.
const COMMITS = [
  {
    hash: '51c7237',
    date: '2026-09-24',
    subject: 'Brand studio: production-ready logo pack, palette engine, clearance checks',
  },
  { hash: 'c225802', date: '2026-09-24', subject: 'Fix auth page flicker' },
  {
    hash: '41e260e',
    date: '2026-07-05',
    subject: 'Refine Brand studio: trademark trust, creativity control, motion & polish',
  },
  {
    hash: 'f24cddc',
    date: '2026-07-04',
    subject: 'feat(web): guided Brand studio flow — logo, style editor, kit download',
  },
  { hash: 'bdf03fd', date: '2026-07-04', subject: 'feat(web): add Brand studio chat interface' },
  {
    hash: 'c8080eb',
    date: '2026-07-03',
    subject: 'feat(dashboard): add sidebar app shell and dashboard route',
  },
];

export function BuiltInPublic() {
  return (
    <Section id="built-in-public">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-10">
          <SectionHeading
            align="left"
            index="08"
            eyebrow="Built in public"
            title={
              <>
                Made by a developer, <Accent>for developers</Accent>
              </>
            }
          />
          <Reveal delay={0.1}>
            <figure className="flex flex-col gap-6 border-l border-brand-400/40 pl-6">
              <blockquote className="text-pretty text-xl leading-9 text-white/80">
                I can wire up auth, a database and an API in a weekend. Then someone says{' '}
                <span className="text-white/45">&ldquo;make it look good&rdquo;</span> and the week
                disappears. Deszyn is the tool I wanted on every one of those projects.
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-cta-primary font-display text-sm font-semibold text-white">
                  T
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-medium text-white">Tushar</span>
                  <span className="text-sm text-white/45">Founder, Deszyn</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="relative">
          <Brackets />
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#08090d]">
            <div className="flex items-center gap-2 border-b border-white/6 px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" aria-hidden="true" />
              <span className="size-2.5 rounded-full bg-white/15" aria-hidden="true" />
              <span className="size-2.5 rounded-full bg-white/15" aria-hidden="true" />
              <span className="ml-3 font-mono text-xs text-white/45">
                <span className="text-brand-400">$</span> git log --oneline main
              </span>
            </div>
            <ol className="flex flex-col py-2 font-mono text-[12.5px]">
              {COMMITS.map((c) => (
                <li
                  key={c.hash}
                  className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-4 py-2.5 transition-colors hover:bg-white/2.5 sm:grid-cols-[auto_1fr_auto]"
                >
                  <span className="text-brand-400">{c.hash}</span>
                  <span className="text-white/75">{c.subject}</span>
                  <time dateTime={c.date} className="col-start-2 text-white/30 sm:col-start-auto">
                    {c.date}
                  </time>
                </li>
              ))}
            </ol>
            <div className="border-t border-white/6 px-4 py-3 font-mono text-xs text-white/35">
              shipping in the open since July 2026
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
