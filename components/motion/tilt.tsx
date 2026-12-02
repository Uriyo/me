'use client';

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

const spring = { stiffness: 220, damping: 22, mass: 0.6 };

/**
 * Leans its contents toward the mouse and lays a soft highlight under the
 * cursor. Mouse only: touch and reduced-motion visitors get a flat card.
 */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const glow = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [0, 1], [4.5, -4.5]), spring);
  const rotateY = useSpring(useTransform(x, [0, 1], [-5.5, 5.5]), spring);
  const glowOpacity = useSpring(glow, spring);
  const left = useTransform(x, (v) => `${v * 100}%`);
  const top = useTransform(y, (v) => `${v * 100}%`);
  const highlight = useMotionTemplate`radial-gradient(360px circle at ${left} ${top}, rgba(253, 231, 37, 0.16), transparent 65%)`;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left) / box.width);
    y.set((e.clientY - box.top) / box.height);
    glow.set(1);
  };
  const onLeave = () => {
    x.set(0.5);
    y.set(0.5);
    glow.set(0);
  };

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: highlight, opacity: glowOpacity }}
      />
    </motion.div>
  );
}
