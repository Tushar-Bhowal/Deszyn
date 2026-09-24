'use client';

import { Check, ChevronDown, Download, FileCode2, Palette } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { downloadBrandKit, type KitGroup, kitEntries, type ThemeFormat } from '@/lib/download-kit';
import { cn } from '@/lib/utils';
import { useStudio } from './studio-provider';

const FORMATS: {
  id: ThemeFormat;
  icon: typeof FileCode2;
  title: string;
  desc: string;
}[] = [
  {
    id: 'shadcn',
    icon: FileCode2,
    title: 'shadcn / Tailwind v4',
    desc: 'globals.css with design tokens (:root, .dark, @theme) — drops into a shadcn app.',
  },
  {
    id: 'plain',
    icon: Palette,
    title: 'Plain CSS variables',
    desc: 'A simple :root { --brand-* } file plus the font @import. Works anywhere.',
  },
];

function KitManifest({ format }: { format: ThemeFormat }) {
  const { brandKit } = useStudio();
  const entries = kitEntries(brandKit, format);
  const groups = entries.reduce<Partial<Record<KitGroup, typeof entries>>>((acc, entry) => {
    const list = acc[entry.group] ?? [];
    list.push(entry);
    acc[entry.group] = list;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-neutral-200">What&apos;s in the kit</span>
        <span className="text-xs text-neutral-500">{entries.length} files</span>
      </div>
      <div className="flex max-h-56 flex-col gap-1 overflow-y-auto rounded-xl border border-white/[0.07] bg-white/[0.02] p-1.5">
        {(Object.keys(groups) as KitGroup[]).map((group) => {
          const list = groups[group] ?? [];
          return (
            <details key={group} className="group rounded-lg" open={group !== 'Icons'}>
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-1.5 text-xs text-neutral-300 hover:bg-white/[0.03]">
                <span>
                  {group} <span className="text-neutral-500">· {list.length}</span>
                </span>
                <ChevronDown className="size-3.5 text-neutral-500 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="flex flex-col pb-1">
                {list.map((entry) => (
                  <li
                    key={entry.path}
                    className="flex items-baseline justify-between gap-3 px-2 py-0.5 text-[0.7rem]"
                  >
                    <span className="truncate font-mono text-neutral-300">{entry.path}</span>
                    <span className="shrink-0 text-neutral-500">{entry.note}</span>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
      <p className="text-[0.7rem] text-neutral-500">
        Every logo size and file type (SVG, PNG, JPG) is in this one zip — nothing is held back
        behind a separate download.
      </p>
    </div>
  );
}

export function DownloadKitDialog({ trigger }: { trigger: React.ReactNode }) {
  const { brandKit } = useStudio();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ThemeFormat>('shadcn');
  const [busy, setBusy] = useState(false);

  const onDownload = async () => {
    setBusy(true);
    try {
      await downloadBrandKit(brandKit, format);
      toast.success('Brand kit downloaded');
      setOpen(false);
    } catch {
      toast.error('Could not build the kit — please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-white/10 bg-[#0d0d0f] text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Download brand kit</DialogTitle>
          <DialogDescription>
            Your full logo pack, favicons, app & social images, a ready-to-paste theme and a
            matching icon set — pick the theme format your project uses.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          {FORMATS.map((option) => {
            const active = format === option.id;
            const Icon = option.icon;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFormat(option.id)}
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3 text-left transition-colors',
                  active
                    ? 'border-[#4f7bff] bg-[#101a33]'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]',
                )}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-[#6f9bff]" />
                <div className="flex-1">
                  <span className="text-sm font-medium text-neutral-100">{option.title}</span>
                  <p className="mt-0.5 text-xs text-neutral-400">{option.desc}</p>
                </div>
                {active && <Check className="mt-0.5 size-4 shrink-0 text-[#6f9bff]" />}
              </button>
            );
          })}
        </div>

        <KitManifest format={format} />

        <DialogFooter>
          <button
            type="button"
            onClick={onDownload}
            disabled={busy}
            className="btn-cta-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="size-4" />
            {busy ? 'Preparing…' : 'Download .zip'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
