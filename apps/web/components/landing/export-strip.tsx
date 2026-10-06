import { Marquee } from '@/components/ui/marquee';
import { cn } from '@/lib/utils';

// Real paths from the downloadable kit (lib/download-kit.ts → kitEntries).
const FILES = [
  'theme/globals.css',
  'logo/logo.svg',
  'logo/horizontal.svg',
  'icons/HomeIcon.tsx',
  'favicon/favicon-32.png',
  'logo/stacked.svg',
  'social/og-image.png',
  'icons/index.ts',
  'logo/one-colour.svg',
  'app-icon/app-icon-1024.png',
  'icons/SearchIcon.tsx',
  'logo/reversed.svg',
  'favicon/favicon.svg',
  'README.txt',
];

const EXT_TONE: Record<string, string> = {
  css: 'bg-sky-400/12 text-sky-300',
  svg: 'bg-orange-400/12 text-orange-300',
  png: 'bg-emerald-400/12 text-emerald-300',
  tsx: 'bg-cyan-400/12 text-cyan-300',
  ts: 'bg-brand-400/12 text-brand-400',
  txt: 'bg-white/8 text-white/60',
};

function FileChip({ path }: { path: string }) {
  const ext = path.split('.').pop() ?? '';
  const slash = path.lastIndexOf('/');
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] py-2 pr-4 pl-2">
      <span
        className={cn(
          'rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase',
          EXT_TONE[ext],
        )}
      >
        {ext}
      </span>
      <span className="font-mono text-[13px] whitespace-nowrap">
        <span className="text-white/35">{path.slice(0, slash + 1)}</span>
        <span className="text-white/80">{path.slice(slash + 1)}</span>
      </span>
    </div>
  );
}

export function ExportStrip() {
  return (
    <section
      aria-label="Files in every brand kit"
      className="relative border-t border-white/6 py-12"
    >
      <p className="mb-7 px-4 text-center text-sm text-white/50">
        Every kit downloads as <span className="text-white/85">real files you own</span>, ready for
        your repo
      </p>
      <div className="relative mx-auto max-w-7xl mask-x-from-85% mask-x-to-100%">
        <Marquee pauseOnHover className="[--duration:55s] [--gap:0.75rem]">
          {FILES.map((f) => (
            <FileChip key={f} path={f} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
