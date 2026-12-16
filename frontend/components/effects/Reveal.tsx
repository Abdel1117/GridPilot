'use client';

import { motion, useReducedMotion, type MotionStyle } from 'motion/react';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  /** Position inside its group — each step adds 0.2s of delay. */
  index?: number;
  className?: string;
  style?: MotionStyle;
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
