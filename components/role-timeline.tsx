'use client';

import { useRef } from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/site';

function RoleEntry({ role }: { role: Role }) {
  const ref = useRef<HTMLLIElement>(null);
  // Counts as reached once its top has climbed past the middle of the window.
  const reached = useInView(ref, { margin: '0px 0px -50% 0px', once: true });

  return (
    <li ref={ref} className="relative grid gap-x-8 gap-y-2 pl-8 md:grid-cols-[10.5rem_minmax(0,1fr)]">
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-[0.6rem] h-[9px] w-[9px] rounded-full border transition-colors duration-500',
          reached ? 'border-reward bg-reward' : 'border-rule bg-ink'
        )}
      />
      <p className="pt-1 text-[0.95rem] tabular-nums text-mist">{role.period}</p>
      <div>
        <h3 className="font-serif text-2xl leading-tight tracking-[-0.01em] text-paper">
          {role.title}, {role.company}
        </h3>
        <ul className="mt-4 max-w-[38rem] list-disc space-y-2.5 pl-5 leading-relaxed text-mist marker:text-rule">
          {role.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** Work history on a rail that fills in as you scroll down through it. */
export function RoleTimeline({ roles }: { roles: Role[] }) {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 0.5', 'end 0.5'] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 24, restDelta: 0.001 });

  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute bottom-0 left-[4px] top-3 w-px bg-rule" />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: fill }}
        className="absolute bottom-0 left-[4px] top-3 w-px origin-top bg-reward"
      />
      <ol ref={list} className="space-y-12">
        {roles.map((role) => (
          <RoleEntry key={`${role.company}-${role.period}`} role={role} />
        ))}
      </ol>
    </div>
  );
}
