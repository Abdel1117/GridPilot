import { useTranslations } from 'next-intl';
import SpotlightCard from '@/components/effects/SpotlightCard';
import SectionHeading from '@/components/ui/SectionHeading';

type LogLine = { time: string; who: string; what: string };
const icon = { fontSize: 22, color: 'var(--color-accent)' } as const;
const body = { color: 'var(--color-neutral-400)' } as const;
const SPARK = 'M0 60 L20 52 L40 58 L60 40 L80 46 L100 30 L120 38 L140 22 L160 34 L180 28 L200 44 L220 36 L240 48 L260 30 L280 38 L300 26';

export default function PlatformBento() {
  const t = useTranslations('platform');
  const log = t.raw('log') as LogLine[];
  return (
    <section id="platform" className="section">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} lead={t('lead')} titleWidth="22ch" />
        <div className="bento">
          <SpotlightCard className="span-2" index={0}>
            <i className="ph ph-chart-line-up" style={icon} />
            <span className="card-title">{t('forecastTitle')}</span>
            <span className="card-body" style={{ ...body, maxWidth: '52ch' }}>{t('forecastBody')}</span>
            <svg viewBox="0 0 640 150" style={{ width: '100%', height: 'auto', marginTop: 'var(--space-4)' }} aria-hidden>
              <line x1="0" y1="42" x2="640" y2="42" stroke="var(--color-neutral-600)" strokeWidth="1" strokeDasharray="4 5" />
              <text x="0" y="34" fontFamily="Inter" fontSize="11" fill="var(--color-neutral-500)">{t('contracted')}</text>
              <line x1="330" y1="10" x2="330" y2="146" stroke="var(--color-neutral-800)" strokeWidth="1" />
              <text x="338" y="144" fontFamily="Inter" fontSize="11" fill="var(--color-neutral-500)">{t('now')}</text>
              <path d="M0 120 C 60 118, 90 96, 150 92 S 250 110, 330 84" fill="none" stroke="var(--color-neutral-400)" strokeWidth="2" strokeLinecap="round" />
              <path d="M330 84 C 380 70, 410 30, 450 28 S 520 80, 640 96" fill="none" stroke="var(--color-neutral-600)" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
              <path d="M330 84 C 380 74, 410 52, 450 52 S 520 84, 640 98" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="450" cy="28" r="5" fill="var(--color-neutral-400)" style={{ animation: 'gp-pulse 2.4s ease-in-out infinite' }} />
              <text x="462" y="22" fontFamily="Inter" fontSize="11" fill="var(--color-neutral-300)">{t('peak')}</text>
              <text x="462" y="68" fontFamily="Inter" fontSize="11" fill="var(--color-accent-300)">{t('withBattery')}</text>
            </svg>
          </SpotlightCard>

          <SpotlightCard index={1}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 12, color: 'var(--color-accent-300)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-accent)', animation: 'gp-pulse 1.6s ease-in-out infinite' }} />
              {t('live')}
            </span>
            <span className="card-title">{t('realtimeTitle')}</span>
            <span className="card-body" style={body}>{t('realtimeBody')}</span>
            <svg viewBox="0 0 300 80" preserveAspectRatio="none" style={{ width: '100%', height: 80, marginTop: 'auto' }} aria-hidden>
              <path d={SPARK} fill="none" stroke="var(--color-accent-700)" strokeWidth="1.5" />
              <path d={SPARK} fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray="60 1140" strokeLinecap="round" style={{ animation: 'gp-trace 5s linear infinite' }} />
            </svg>
          </SpotlightCard>

          {([
            ['ph-buildings', 'multisite'],
            ['ph-users-three', 'roles'],
            ['ph-sliders-horizontal', 'config'],
          ] as const).map(([ic, key], i) => (
            <SpotlightCard key={key} index={i}>
              <i className={`ph ${ic}`} style={icon} />
              <span className="card-title">{t(`${key}Title`)}</span>
              <span className="card-body" style={body}>{t(`${key}Body`)}</span>
            </SpotlightCard>
          ))}

          <SpotlightCard className="span-all split-faq" style={{ alignItems: 'center', gap: 'calc(var(--space-8) * 1.5)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <i className="ph ph-list-checks" style={icon} />
              <span className="card-title">{t('auditTitle')}</span>
              <span className="card-body" style={body}>{t('auditBody')}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12 }}>
              {log.map((l) => (
                <div key={l.time} style={{ display: 'grid', gridTemplateColumns: '48px 90px minmax(0, 1fr)', gap: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', border: '1px solid var(--color-neutral-800)', borderRadius: 'var(--radius-md)', color: 'var(--color-neutral-300)' }}>
                  <span style={{ color: 'var(--color-neutral-600)' }}>{l.time}</span>
                  <span style={{ color: 'var(--color-accent-300)' }}>{l.who}</span>
                  <span>{l.what}</span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
