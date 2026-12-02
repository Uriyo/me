'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';
import { focusAreas } from '@/lib/site';

/**
 * The five focus areas as one loop. Scrolling draws the line through them and
 * lights each step as it is reached; the return path closes last. Pointing at
 * a step brings it forward.
 */
export function FocusLoop() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.82', 'start 0.28'] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 24, restDelta: 0.001 });
  const [reached, setReached] = useState(0);
  const [closed, setClosed] = useState(false);
  const [pointed, setPointed] = useState<number | null>(null);
  const count = focusAreas.length;

  useMotionValueEvent(progress, 'change', (v) => {
    setReached(v <= 0.01 ? 0 : Math.min(count, Math.floor(v * count * 0.999) + 1));
    setClosed(v >= 0.97);
  });

  return (
    <>
      <div ref={track} className="relative">
        {/* The line the steps sit on, and the part of it scrolled so far. */}
        <span aria-hidden="true" className="absolute left-0 top-0 h-full w-px bg-rule lg:h-px lg:w-full" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: progress }}
          className="absolute left-0 top-0 h-full w-px origin-top bg-reward lg:hidden"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleX: progress }}
          className="absolute left-0 top-0 hidden h-px w-full origin-left bg-reward lg:block"
        />

        {/* Numbered because the order is real: each step feeds the next. */}
        <ol className="grid gap-y-10 lg:grid-cols-5 lg:gap-x-8">
          {focusAreas.map((area, i) => {
            const lit = i < reached;
            const faded = pointed !== null && pointed !== i;
            return (
              <li
                key={area.name}
                onPointerEnter={() => setPointed(i)}
                onPointerLeave={() => setPointed(null)}
                className={cn(
                  'relative pl-7 transition-opacity duration-300 lg:pl-0 lg:pt-9',
                  faded ? 'opacity-50' : 'opacity-100'
                )}
              >
                <span
                  className={cn(
                    'absolute -left-[13px] top-0 flex h-[26px] w-[26px] items-center justify-center rounded-full border text-sm tabular-nums transition-colors duration-300 lg:-top-[13px] lg:left-0',
                    lit ? 'border-reward bg-reward text-ink' : 'border-rule bg-ink text-mist'
                  )}
                >
                  {i + 1}
                </span>
                <h3
                  className={cn(
                    'font-serif text-2xl leading-tight tracking-[-0.01em] transition-colors duration-300',
                    lit ? 'text-paper' : 'text-mist'
                  )}
                >
                  {area.name}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{area.summary}</p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* The return path: step 5 back to step 1. */}
      <div
        aria-hidden="true"
        className={cn(
          'relative mt-10 hidden h-7 rounded-b-xl border border-t-0 transition-colors duration-500 lg:block',
          closed ? 'border-reward' : 'border-rule'
        )}
      >
        <span
          className={cn(
            'absolute -left-[5.5px] -top-[5px] border-x-[5px] border-b-[8px] border-x-transparent transition-colors duration-500',
            closed ? 'border-b-reward' : 'border-b-rule'
          )}
        />
      </div>
      <p
        className={cn(
          'mt-8 text-sm transition-colors duration-500 lg:mt-4 lg:text-center',
          closed ? 'text-paper' : 'text-mist'
        )}
      >
        Feedback from step 5 becomes the reward for the next pass through step 1.
      </p>
    </>
  );
}
