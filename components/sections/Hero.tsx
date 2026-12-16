import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import BlurText from '@/components/effects/BlurText';
import CountUp from '@/components/effects/CountUp';
import ImageSlot from '@/components/ui/ImageSlot';

const CURVE = 'M0 380 C 120 380, 180 250, 300 250 S 420 340, 520 300 S 640 120, 760 170 S 900 330, 1020 290 S 1160 140, 1280 210 S 1440 350, 1600 300';

export default function Hero() {
  const t = useTranslations('hero');
  return (
    <section className="hero">
      <div className="glow hero__glow" aria-hidden />
      <svg viewBox="0 0 1600 500" preserveAspectRatio="none" aria-hidden
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: '62%', opacity: 0.5, pointerEvents: 'none' }}>
        <path d={CURVE} fill="none" stroke="var(--color-accent-700)" strokeWidth="1.5" />
        <path d={CURVE} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeDasharray="180 1020" strokeLinecap="round" style={{ animation: 'gp-trace 9s linear infinite' }} />
        <path d="M0 440 C 160 440, 240 400, 400 405 S 620 430, 800 400 S 1060 370, 1240 395 S 1460 425, 1600 405" fill="none" stroke="var(--color-neutral-800)" strokeWidth="1" />
      </svg>

      <div className="container split">
        <div style={{ minWidth: 0 }}>
          <span className="tag tag-outline" style={{ display: 'inline-flex', gap: 'var(--space-2)', alignItems: 'center' }}>
            <i className="ph ph-trend-up" style={{ fontSize: 13 }} />
            {t('tag')}
          </span>
          <h1 className="hero__title"><BlurText text={t('title')} accentLast /></h1>
          <p className="hero__lead">{t('lead')}</p>
          <div className="row">
            <Link href="/signup" className="btn btn-primary btn-lg">{t('trial')}</Link>
            <a href="#demo" className="btn btn-ghost btn-lg">{t('demo')}</a>
          </div>
          <div className="hero__stats">
            <div><CountUp to={18} kind="neg-pct" style={{ fontSize: 34 }} /><div className="stat-label" style={{ maxWidth: '16ch' }}>{t('statPeak')}</div></div>
            <div className="hero__divider" />
            <div><CountUp to={41} kind="tonnes" style={{ fontSize: 34 }} /><div className="stat-label" style={{ maxWidth: '16ch' }}>{t('statCo2')}</div></div>
            <div className="hero__divider" />
            <div><CountUp to={1} kind="days" style={{ fontSize: 34 }} /><div className="stat-label" style={{ maxWidth: '16ch' }}>{t('statOnboard')}</div></div>
          </div>
        </div>

        <div style={{ position: 'relative', minWidth: 0 }}>
          <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)', height: 400 }}>
            <ImageSlot label={t('image')} />
          </div>
          <div className="card elev-md hero__float">
            <span className="card-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <i className="ph ph-wind" style={{ fontSize: 13, animation: 'gp-pulse 3s ease-in-out infinite' }} />
              {t('liveKicker')}
            </span>
            <span className="card-title" style={{ fontSize: 15 }}>{t('liveTitle')}</span>
            <span className="card-body" style={{ fontSize: 13, color: 'var(--color-accent-300)' }}>{t('liveBody')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
