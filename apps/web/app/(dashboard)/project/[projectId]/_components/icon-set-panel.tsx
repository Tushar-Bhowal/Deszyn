'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';

import type { LookPreset } from '@/lib/contracts';
import { BRAND_ICONS, componentName, iconComponentSource, iconSvg } from '@/lib/icon-set';

export function IconSetPanel({ look, primary }: { look: LookPreset; primary: string }) {
  const copy = async (source: string, name: string) => {
    try {
      await navigator.clipboard.writeText(source);
      toast.success(`${name} copied`);
    } catch {
      toast.error('Could not copy — your browser blocked clipboard access.');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-neutral-500">
        One consistent set that follows your look: {look.iconStroke}px strokes with{' '}
        {look.iconJoin === 'round' ? 'round' : 'sharp'} joins on a 24px grid. Click any icon to copy
        it as a React component — all {BRAND_ICONS.length} are in the brand kit download.
      </p>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {BRAND_ICONS.map((icon) => (
          <button
            key={icon.name}
            type="button"
            onClick={() => copy(iconComponentSource(icon, look), componentName(icon))}
            aria-label={`Copy ${componentName(icon)} component`}
            className="group flex flex-col items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:bg-white/[0.05]"
          >
            <span
              className="size-6"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: icon SVG built locally from fixed path data
              dangerouslySetInnerHTML={{ __html: iconSvg(icon, look, primary) }}
            />
            <span className="flex items-center gap-1 text-[0.62rem] text-neutral-500 group-hover:text-neutral-300">
              {icon.name}
              <Copy className="size-2.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-white/[0.07] bg-[#0d0d0f] p-3">
        <span className="text-[0.66rem] text-neutral-500">In context</span>
        <div className="flex items-center gap-4 text-neutral-200">
          {BRAND_ICONS.slice(0, 5).map((icon) => (
            <span
              key={icon.name}
              className="size-5"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: icon SVG built locally from fixed path data
              dangerouslySetInnerHTML={{ __html: iconSvg(icon, look, 'currentColor', 20) }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
