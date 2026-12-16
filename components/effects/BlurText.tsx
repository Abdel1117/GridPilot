'use client';

import { motion, useReducedMotion } from 'motion/react';

/** Words arrive one by one out of a blur (React Bits "BlurText" pattern). */
export default function BlurText({ text, accentLast = false }: { text: string; accentLast?: boolean }) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <motion.span
            style={{
              display: 'inline-block',
              color: accentLast && i === words.length - 1 ? 'var(--color-accent-300)' : undefined,
            }}
            initial={reduce ? false : { opacity: 0, filter: 'blur(10px)', y: 10 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 + i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </>
  );
}
