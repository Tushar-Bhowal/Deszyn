'use client';

import { type MotionValue, motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Section, usePrefersReducedMotion } from './primitives';

const LINES: { text: string }[] = [
  { text: 'The code takes two days. The design takes three.' },
  { text: 'Dribbble tabs, a template that almost fits, CSS variables tuned at 2am.' },
  { text: 'Deszyn removes that bottleneck.' },
];

const WORDS = LINES.flatMap((line, li) =>
  line.text.split(' ').map((word, wi) => ({ word, key: `${li}-${wi}` })),
);

export function ProblemStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  const reduced = usePrefersReducedMotion();

  return (
    <Section innerClassName="py-28 md:py-40">
      <p className="sr-only">{LINES.map((l) => l.text).join(' ')}</p>
      <p
        ref={ref}
        aria-hidden="true"
        className="mx-auto max-w-5xl text-center font-display text-3xl leading-[1.2] font-medium tracking-tight text-balance sm:text-4xl lg:text-[3.25rem]"
      >
        {WORDS.map((w, i) => (
          <Word
            key={w.key}
            progress={scrollYProgress}
            range={[i / WORDS.length, (i + 1) / WORDS.length]}
            still={reduced}
          >
            {w.word}
          </Word>
        ))}
      </p>
    </Section>
  );
}

function Word({
  children,
  progress,
  range,
  still,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  still: boolean;
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span
      style={{ opacity: still ? 1 : opacity }}
      className="inline-block pr-[0.25em] text-white"
    >
      {children}
    </motion.span>
  );
}
