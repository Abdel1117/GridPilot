'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

type Props = {
  children: ReactNode;
  /** Position inside its group — each step adds 0.2s of delay. */
  index?: number;
  className?: string;
  style?: CSSProperties;
};

export default function Reveal({ children, index = 0, className, style }: Props) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: 'easeOut', delay: index * 0.2 }}
    >
      {children}
    </motion.div>
  );
}
