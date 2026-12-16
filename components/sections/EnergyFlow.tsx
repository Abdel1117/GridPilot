import { useTranslations } from 'next-intl';
import CountUp from '@/components/effects/CountUp';
import SectionHeading from '@/components/ui/SectionHeading';

type Node = { name: string; sub: string };
const ROWS = [55, 115, 175];

export default function EnergyFlow() {
  const t = useTranslations('flow');
  const sources = t.raw('sources') as Node[];
  const assets = t.raw('assets') as Node[];
  return (
    <section id="impact" className="section section--flush">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} lead={t('lead')} />
        <div className="card elev-sm" style={{ padding: 'calc(var(--space-8) * 1.5)', gap: 'var(--space-8)' }}>
          <svg viewBox="0 0 1000 240" style={{ width: '100%', height: 'auto' }} role="img" aria-label={t('title')}>
            <g stroke="var(--color-neutral-800)" strokeWidth="1">
              <line x1="0" y1="60" x2="1000" y2="60" /><line x1="0" y1="120" x2="1000" y2="120" /><line x1="0" y1="180" x2="1000" y2="180" />
            </g>
            <g stroke="var(--color-accent)" strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="14 26" style={{ animation: 'gp-flow 3.2s linear infinite' }}>
              <path d="M170 60 C 300 60, 340 120, 470 120" /><path d="M170 120 L 470 120" /><path d="M170 180 C 300 180, 340 120, 470 120" />
              <path d="M530 120 C 660 120, 700 60, 830 60" /><path d="M530 120 L 830 120" /><path d="M530 120 C 660 120, 700 180, 830 180" />
            </g>
            <g fontFamily="Inter" fontSize="13" fill="var(--color-neutral-300)">
              {sources.map((s, i) => (
                <g key={s.name} textAnchor="end">
                  <text x="160" y={ROWS[i]}>{s.name}</text>
                  <text x="160" y={ROWS[i] + 19} fontSize="11" fill="var(--color-neutral-600)">{s.sub}</text>
                </g>
              ))}
              {assets.map((a, i) => (
                <g key={a.name} textAnchor="start">
                  <text x="842" y={ROWS[i]}>{a.name}</text>
                  <text x="842" y={ROWS[i] + 19} fontSize="11" fill="var(--color-neutral-600)">{a.sub}</text>
                </g>
              ))}
            </g>
            <rect x="472" y="86" width="56" height="68" rx="10" fill="var(--color-accent-900)" stroke="var(--color-accent-600)" strokeWidth="1" />
            <text x="500" y="116" fontFamily="Inter" fontSize="11" fill="var(--color-accent-200)" textAnchor="middle">Grid</text>
            <text x="500" y="132" fontFamily="Inter" fontSize="11" fill="var(--color-accent-200)" textAnchor="middle">Pilot</text>
          </svg>
          <div className="grid-stats" style={{ borderTop: '1px solid var(--color-neutral-900)', paddingTop: 'var(--space-8)' }}>
            <div><CountUp to={18} kind="neg-pct" style={{ fontSize: 30 }} /><div className="stat-label">{t('statPeak')}</div></div>
            <div><CountUp to={41} kind="tonnes" style={{ fontSize: 30 }} /><div className="stat-label">{t('statCo2')}</div></div>
            <div><CountUp to={71} kind="pct" style={{ fontSize: 30 }} /><div className="stat-label">{t('statShifted')}</div></div>
            <div><CountUp to={210} kind="eur-k" style={{ fontSize: 30 }} /><div className="stat-label">{t('statSaved')}</div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
