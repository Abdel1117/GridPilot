import { useTranslations } from 'next-intl';
import CountUp from '@/components/effects/CountUp';
import type { StatKind } from '@/lib/format';

const CURVE = 'M0 150 C 150 150, 220 60, 380 80 S 620 170, 800 110 S 1040 40, 1200 90';
const STATS: { to: number; kind: StatKind; key: string }[] = [
  { to: 18, kind: 'neg-pct', key: 'peak' },
  { to: 41, kind: 'tonnes', key: 'co2' },
  { to: 210, kind: 'eur-k', key: 'saved' },
  { to: 100, kind: 'pct', key: 'logged' },
];

export default function StatBand() {
  const t = useTranslations('band');
  return (
    <section style={{ background: 'var(--color-section)', padding: 'calc(var(--space-8) * 2.5) calc(var(--space-8) * 2)', position: 'relative', overflow: 'hidden' }}>
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.28, pointerEvents: 'none' }}>
        <path d={CURVE} fill="none" stroke="var(--color-section-ghost)" strokeWidth="2" />
        <path d={CURVE} fill="none" stroke="var(--color-neutral-100)" strokeWidth="2" strokeDasharray="120 900" strokeLinecap="round" style={{ animation: 'gp-trace 11s linear infinite' }} />
      </svg>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'calc(var(--space-8) * 1.5)', alignItems: 'end' }}>
        {STATS.map((s) => (
          <div key={s.key}>
            <CountUp to={s.to} kind={s.kind} className="" style={{ fontFamily: 'var(--font-heading)', fontSize: 46, color: 'var(--color-neutral-100)' }} />
            <div style={{ fontSize: 13, color: 'var(--color-neutral-300)', marginTop: 'var(--space-2)' }}>{t(s.key)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
