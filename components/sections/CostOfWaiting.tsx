import { useLocale, useTranslations } from 'next-intl';
import { formatEurCompact } from '@/lib/format';

type Price = { value: string; label: string };
const Y = [[315, 100000], [250, 125000], [185, 150000], [120, 175000], [55, 200000]] as const;
const YEARS = [[70, 2026], [242, 2027], [415, 2028], [587, 2029], [760, 2030]] as const;

export default function CostOfWaiting() {
  const t = useTranslations('waiting');
  const locale = useLocale();
  const prices = t.raw('prices') as Price[];
  const legend = (color: string, label: string, dashed = false) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
      <span style={{ width: 18, height: 0, borderTop: `2px ${dashed ? 'dashed' : 'solid'} ${color}`, display: 'inline-block' }} />
      {label}
    </span>
  );

  return (
    <section className="section">
      <div className="container">
        <span className="card-kicker">{t('kicker')}</span>
        <h2 className="h2">{t('title')}</h2>
        <div className="split-wide" style={{ marginTop: 'calc(var(--space-8) * 1.5)' }}>
          <div className="card elev-sm" style={{ padding: 'var(--space-8)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-6)', flexWrap: 'wrap', marginBottom: 'var(--space-6)' }}>
              <span className="card-title">{t('chartTitle')}</span>
              <div style={{ display: 'flex', gap: 'var(--space-6)', fontSize: 12, color: 'var(--color-neutral-500)' }}>
                {legend('var(--color-neutral-500)', t('without'), true)}
                {legend('var(--color-accent)', t('with'))}
              </div>
            </div>
            <svg viewBox="0 0 800 360" style={{ width: '100%', height: 'auto' }} role="img" aria-label={t('chartTitle')}>
              <defs>
                <linearGradient id="gapFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9184d9" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#9184d9" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <g stroke="var(--color-neutral-900)" strokeWidth="1">
                {[50, 115, 180, 245].map((y) => <line key={y} x1="70" y1={y} x2="760" y2={y} />)}
              </g>
              <line x1="70" y1="310" x2="760" y2="310" stroke="var(--color-neutral-800)" strokeWidth="1" />
              <g fontFamily="Inter" fontSize="11" fill="var(--color-neutral-600)" textAnchor="end">
                {Y.map(([y, v]) => <text key={y} x="58" y={y}>{formatEurCompact(v, locale)}</text>)}
              </g>
              <g fontFamily="Inter" fontSize="11" fill="var(--color-neutral-600)" textAnchor="middle">
                {YEARS.map(([x, yr]) => <text key={yr} x={x} y="336">{yr}</text>)}
              </g>
              <path d="M 70 280 C 250 256, 500 192, 760 85 L 760 228 C 500 238, 250 256, 70 280 Z" fill="url(#gapFill)" />
              <path d="M 70 280 C 250 256, 500 192, 760 85" fill="none" stroke="var(--color-neutral-500)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="7 5" />
              <path d="M 70 280 C 250 270, 500 249, 760 228" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="760" cy="85" r="4.5" fill="var(--color-neutral-500)" />
              <circle cx="760" cy="228" r="4.5" fill="var(--color-accent)" />
              <text x="748" y="70" fontFamily="Inter" fontSize="13" fill="var(--color-neutral-300)" textAnchor="end">{formatEurCompact(187000, locale)} {t('perYear')}</text>
              <text x="748" y="255" fontFamily="Inter" fontSize="13" fill="var(--color-accent-300)" textAnchor="end">{formatEurCompact(113000, locale)} {t('perYear')}</text>
              <line x1="600" y1="132" x2="600" y2="236" stroke="var(--color-accent-700)" strokeWidth="1" strokeDasharray="3 4" />
              <rect x="508" y="158" width="184" height="46" rx="8" fill="var(--color-accent-900)" stroke="var(--color-accent-700)" strokeWidth="1" />
              <text x="600" y="177" fontFamily="Inter" fontSize="12" fill="var(--color-neutral-300)" textAnchor="middle">{t('cumulative')}</text>
              <text x="600" y="195" fontFamily="Inter" fontSize="15" fill="var(--color-accent-200)" textAnchor="middle">{t('cumulativeValue')}</text>
            </svg>
            <p className="card-meta" style={{ marginTop: 'var(--space-6)' }}>{t('note')}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div className="card elev-sm" style={{ padding: 'var(--space-8)', gap: 'var(--space-6)', flex: 1 }}>
              <span className="card-kicker">{t('pricesKicker')}</span>
              {prices.map((p) => (
                <div key={p.value}>
                  <div className="stat-value" style={{ fontSize: 28 }}>{p.value}</div>
                  <div className="stat-label">{p.label}</div>
                </div>
              ))}
            </div>
            <div className="card elev-sm" style={{ padding: 'var(--space-8)', gap: 'var(--space-4)' }}>
              <span className="card-title" style={{ fontSize: 15 }}>{t('earlyTitle')}</span>
              <span className="card-body" style={{ color: 'var(--color-neutral-400)', fontSize: 13 }}>{t('earlyBody')}</span>
              <a href="#calculator" className="btn btn-primary btn-block">{t('earlyCta')}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
