'use client';

import { useEffect, useRef } from 'react';

const VIEW_W = 696;
const VIEW_H = 316;

function buildPaths(position: number) {
  return Array.from({ length: 36 }, (_, i) => ({
    d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
      380 - i * 5 * position
    } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
      152 - i * 5 * position
    } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
      684 - i * 5 * position
    } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
    width: 0.5 + i * 0.03,
    alpha: Math.min(1, 0.1 + i * 0.03),
    duration: (20 + ((i * 7) % 10)) * 1000,
  }));
}

// Drawn on a canvas because animating SVG strokes repaints the page every frame,
// and Chrome drops page tiles (visible flicker) when it can't keep up.
export function FloatingPaths({ position }: { position: 1 | -1 }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const paths = buildPaths(position).map((p) => {
      svg.setAttribute('d', p.d);
      return { ...p, path: new Path2D(p.d), length: svg.getTotalLength() };
    });
    const color = getComputedStyle(canvas).color;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      scale = Math.min(width / VIEW_W, height / VIEW_H) * dpr;
      offsetX = (canvas.width - VIEW_W * scale) / 2;
      offsetY = (canvas.height - VIEW_H * scale) / 2;
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
      ctx.strokeStyle = color;
      for (const p of paths) {
        const t = reduceMotion ? 1 : (now % p.duration) / p.duration;
        const wave = t < 0.5 ? t * 2 : 2 - t * 2;
        ctx.lineWidth = p.width;
        ctx.globalAlpha = p.alpha * (0.3 + 0.3 * wave);
        ctx.setLineDash([(0.3 + 0.7 * t) * p.length, p.length]);
        ctx.lineDashOffset = -wave * p.length;
        ctx.stroke(p.path);
      }
    };

    let frame = 0;
    const start = performance.now();
    const loop = (now: number) => {
      draw(now - start);
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw(0);
    });
    observer.observe(canvas);
    resize();
    if (reduceMotion) draw(0);
    else frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [position]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full text-blue-600" />
    </div>
  );
}
