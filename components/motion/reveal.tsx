'use client';

import { motion } from 'framer-motion';

const tags = { div: motion.div, li: motion.li, section: motion.section };

/**
 * Fades and lifts its children into place the first time they scroll into
 * view. `delay` staggers siblings. Marked with data-reveal so the page can
 * show everything when scripts are off.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: keyof typeof tags;
}) {
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }}
    >
      {children}
    </Tag>
  );
}
