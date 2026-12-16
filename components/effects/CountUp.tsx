'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useLocale } from 'next-intl';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatStat, type StatKind } from '@/lib/format';

type Props = { to: number; kind: StatKind; className?: string; style?: CSSProperties };

/** Counts from 0 to `to` the first time it scrolls into view. SSR renders the final value. */
export default function CountUp({ to, kind, className = 'stat-value', style }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  const locale = useLocale();
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.3,
      ease: [0.33, 1, 0.68, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref} className={className} style={{ display: 'block', ...style }}>
      {formatStat(kind, value, locale)}
    </span>
  );
}
