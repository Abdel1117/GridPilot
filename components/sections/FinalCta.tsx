import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function FinalCta() {
  const t = useTranslations('cta');
  return (
    <section id="demo" className="section" style={{ paddingBlock: 'calc(var(--space-8) * 3.5)', overflow: 'hidden' }}>
      <div className="glow" aria-hidden style={{ background: 'radial-gradient(100% 100% at 88% 100%, var(--color-accent-900) 0%, transparent 60%)', animation: 'gp-drift 28s ease-in-out infinite' }} />
      <div className="container">
        <h2 style={{ fontSize: 'clamp(34px, 5vw, 50px)', margin: '0 0 var(--space-6)', maxWidth: '18ch' }}>{t('title')}</h2>
        <p style={{ fontSize: 17, color: 'var(--color-neutral-400)', maxWidth: '48ch', margin: '0 0 var(--space-8)' }}>{t('lead')}</p>
        <div className="row">
          <Link href="/signup" className="btn btn-primary btn-lg">{t('primary')}</Link>
          <a href="mailto:hello@gridpilot.io" className="btn btn-secondary btn-lg">{t('secondary')}</a>
        </div>
      </div>
    </section>
  );
}
