'use client';

import { MotionConfig } from 'framer-motion';

/** Turns off movement (but not fades) for visitors who ask for reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
