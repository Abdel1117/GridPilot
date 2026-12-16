'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import SectionHeading from '@/components/ui/SectionHeading';
import { computeSavings } from '@/lib/savings';
import { formatEur, formatEurCompact } from '@/lib/format';

type AssetKey = 'battery' | 'solar' | 'ev';
const ASSETS: { key: AssetKey; icon: string }[] = [
  { key: 'battery', icon: 'ph-battery-charging' },
  { key: 'solar', icon: 'ph-sun' },
  { key: 'ev', icon: 'ph-plug-charging' },
];

const num = { fontFamily: 'var(--font-heading)', fontVariantNumeric: 'tabular-nums' } as const;

export default function SavingsCalculator() {
  const t = useTranslations('calculator');
  const locale = useLocale();
  const [bill, setBill] = useState(12000);
  const [sites, setSites] = useState(3);
  const [assets, setAssets] = useState<Record<AssetKey, boolean>>({ battery: true, solar: true, ev: false });

  const r = computeSavings({ monthlyBill: bill, sites, ...assets });
  const pct = locale.startsWith('fr') ? '\u202f%' : '%';

  return (
    <section id="calculator" className="section">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} lead={t('lead')} titleWidth="22ch" />
        <div className="split-even">
          <div className="card elev-sm" style={{ padding: 'calc(var(--space-8) * 1.25)', gap: 'calc(var(--space-8) * 1.25)' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-4)' }}>
                <span className="card-title" style={{ fontSize: 15 }}>{t('bill')}</span>
                <span style={{ ...num, fontSize: 22, color: 'var(--color-accent-300)' }}>{formatEur(bill, locale)}</span>
              </span>
              <input className="range" type="range" min={2000} max={100000} step={1000} value={bill} onChange={(e) => setBill(+e.target.value)} />
              <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-neutral-600)' }}>
                <span>{formatEurCompact(2000, locale)}</span><span>{formatEurCompact(100000, locale)}</span>
              </span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 'var(--space-4)' }}>
                <span className="card-title" style={{ fontSize: 15 }}>{t('sites')}</span>
                <span style={{ ...num, fontSize: 22, color: 'var(--color-accent-300)' }}>{sites}</span>
              </span>
              <input className="range" type="range" min={1} max={50} step={1} value={sites} onChange={(e) => setSites(+e.target.value)} />
              <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-neutral-600)' }}><span>1</span><span>50</span></span>
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <span className="card-title" style={{ fontSize: 15 }}>{t('assets')}</span>
              <div className="row" style={{ gap: 'var(--space-3)' }}>
                {ASSETS.map(({ key, icon }) => (
                  <button
                    key={key}
                    type="button"
                    className={assets[key] ? 'btn btn-primary' : 'btn btn-secondary'}
                    aria-pressed={assets[key]}
                    onClick={() => setAssets((a) => ({ ...a, [key]: !a[key] }))}
                    style={{ fontSize: 14 }}
                  >
                    <i className={`ph ${icon}`} />{t(key)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card elev-md" style={{ padding: 'calc(var(--space-8) * 1.25)', gap: 'var(--space-6)', position: 'relative', overflow: 'hidden' }}>
            <div className="glow" style={{ background: 'radial-gradient(90% 70% at 100% 0%, var(--color-accent-900) 0%, transparent 70%)' }} aria-hidden />
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', height: '100%' }} aria-live="polite">
              <span className="card-kicker">{t('result')}</span>
              <div style={{ ...num, fontSize: 'clamp(44px, 6vw, 64px)', lineHeight: 1, color: 'var(--color-neutral-100)' }}>{formatEur(r.annualSavings, locale)}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--space-4)', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--color-neutral-800)' }}>
                <div><div style={{ ...num, fontSize: 22, color: 'var(--color-accent-300)' }}>{Math.round(r.co2Tonnes)}&#8239;t</div><div className="stat-label" style={{ fontSize: 12 }}>{t('co2')}</div></div>
                <div><div style={{ ...num, fontSize: 22, color: 'var(--color-accent-300)' }}>{formatEurCompact(r.fiveYear, locale)}</div><div className="stat-label" style={{ fontSize: 12 }}>{t('five')}</div></div>
                <div><div style={{ ...num, fontSize: 22, color: 'var(--color-accent-300)' }}>{Math.round(r.rate * 100)}{pct}</div><div className="stat-label" style={{ fontSize: 12 }}>{t('share')}</div></div>
              </div>
              <Link href="/signup" className="btn btn-primary btn-block" style={{ marginTop: 'auto' }}>{t('cta')}</Link>
              <p className="card-meta" style={{ margin: 0 }}>{t('note')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
