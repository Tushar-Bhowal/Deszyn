'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Paintbrush, RotateCcw, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { buildRamp, contrastRatio, rateContrast } from '@/lib/color';
import { FONT_PAIRINGS } from '@/lib/mock/brand';
import { cn } from '@/lib/utils';
import { LANDING_PALETTES, useBrandTheme } from './brand-theme';
import { EASE } from './primitives';

const STRIP = [2, 4, 5, 7, 9];
const PALETTES = LANDING_PALETTES.map((p) => ({
  id: p.id,
  label: p.label,
  strip: STRIP.map((i) => buildRamp(p.primary)[i].hex),
}));

export function RebrandDock() {
  const theme = useBrandTheme();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const colorId = useId();

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const ratio = contrastRatio(theme.cta.hex, '#FFFFFF');

  return (
    <div className="fixed right-4 bottom-4 z-60 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id={panelId}
            tabIndex={-1}
            role="dialog"
            aria-label="Rebrand this page"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex max-h-[calc(100dvh-6rem)] w-[min(340px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-xl outline-none border border-white/10 bg-[#0b0c11]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/6 p-4">
              <div>
                <p className="font-display text-[15px] font-medium text-white">Rebrand this page</p>
                <p className="mt-0.5 font-mono text-[11px] text-white/40">
                  same engine as the studio
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="grid size-7 place-items-center rounded-xl text-white/50 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-4">
              <fieldset className="flex flex-col gap-2.5">
                <legend className="mb-2.5 font-mono text-[11px] tracking-wider text-white/45 uppercase">
                  Palette
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={theme.paletteId === p.id}
                      onClick={() => theme.setPalette(p.id)}
                      className={cn(
                        'flex flex-col gap-2 rounded-xl border p-2.5 text-left text-xs transition-colors',
                        theme.paletteId === p.id
                          ? 'border-white/30 bg-white/6 text-white'
                          : 'border-white/8 text-white/60 hover:border-white/15',
                      )}
                    >
                      <span className="flex h-3 overflow-hidden rounded-md">
                        {p.strip.map((hex) => (
                          <span key={hex} className="flex-1" style={{ background: hex }} />
                        ))}
                      </span>
                      {p.label}
                    </button>
                  ))}
                </div>
                <label
                  htmlFor={colorId}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-2.5 text-xs transition-colors',
                    theme.paletteId === 'custom'
                      ? 'border-white/30 bg-white/6 text-white'
                      : 'border-white/8 text-white/60 hover:border-white/15',
                  )}
                >
                  <span>Your own colour</span>
                  <span className="flex items-center gap-2 font-mono text-white/70">
                    {theme.primary.toUpperCase()}
                    <input
                      id={colorId}
                      type="color"
                      value={theme.primary.toLowerCase()}
                      onChange={(e) => theme.setCustomColor(e.target.value)}
                      className="size-6 cursor-pointer rounded-md border-0 bg-transparent p-0"
                    />
                  </span>
                </label>
              </fieldset>

              <fieldset>
                <legend className="mb-2.5 font-mono text-[11px] tracking-wider text-white/45 uppercase">
                  Type
                </legend>
                <div className="flex flex-col gap-1">
                  {FONT_PAIRINGS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={theme.fontId === f.id}
                      onClick={() => theme.setFont(f.id)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors',
                        theme.fontId === f.id
                          ? 'bg-white/6 text-white'
                          : 'text-white/55 hover:bg-white/3',
                      )}
                    >
                      <span
                        className="w-8 text-lg leading-none"
                        style={{ fontFamily: f.displayVar }}
                      >
                        Aa
                      </span>
                      <span className="flex flex-col">
                        <span className="text-xs">{f.label}</span>
                        <span className="text-[11px] text-white/40">
                          {f.displayFamily} / {f.bodyFamily}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/6 px-4 py-3">
              <span className="font-mono text-[11px] text-white/45">
                button {theme.cta.hex.toUpperCase()} · {ratio.toFixed(1)}:1{' '}
                <span className="text-emerald-300">{rateContrast(ratio)}</span>
              </span>
              <button
                type="button"
                onClick={theme.reset}
                className="flex items-center gap-1.5 rounded-xl px-2 py-1 text-xs text-white/55 transition-colors hover:bg-white/5 hover:text-white"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#0b0c11]/90 p-2 sm:pr-4 text-sm font-medium text-white shadow-[0_12px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-colors hover:border-white/25"
      >
        <span className="relative grid size-7 place-items-center rounded-lg bg-brand-cta">
          <Paintbrush className="size-3.5" aria-hidden="true" />
          {!open && (
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-lg bg-brand-cta opacity-30"
            />
          )}
        </span>
        <span className="max-sm:sr-only">Make it yours</span>
      </button>
    </div>
  );
}
