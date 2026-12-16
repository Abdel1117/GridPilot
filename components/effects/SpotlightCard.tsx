'use client';

import { motion, useReducedMotion, type MotionStyle } from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';

type Props = { children: ReactNode; index?: number; className?: string; style?: MotionStyle };

/** Card with a pointer-following accent light (React Bits "SpotlightCard" pattern) + scroll reveal. */
export default function SpotlightCard({ children, index = 0, className = '', style }: Props) {
  const reduce = useReducedMotion();
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <motion.div
      className={`card elev-sm spot ${className}`}
      style={{ padding: 'var(--space-8)', gap: 'var(--space-3)', ...style }}
      onMouseMove={onMove}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay: index * 0.2 }}
    >
      {children}
      <span className="spot__glow" aria-hidden />
    </motion.div>
  );
}
