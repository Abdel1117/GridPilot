import { useTranslations } from 'next-intl';
import ImageSlot from '@/components/ui/ImageSlot';

const ICONS = ['ph-sun', 'ph-wind', 'ph-battery-charging', 'ph-plug-charging', 'ph-buildings', 'ph-gauge'];

// Drop client logos in /public/logos and list them here (white on transparent works best).
const LOGOS: { src?: string; name: string }[] = Array.from({ length: 6 }, (_, i) => ({ name: `logo-${i + 1}` }));

export default function SourceBand() {
  const t = useTranslations();
  const items = t.raw('sources.items') as string[];
  return (
    <>
      <section style={{ padding: 'var(--space-8) calc(var(--space-8) * 2)', borderTop: '1px solid var(--color-neutral-900)', borderBottom: '1px solid var(--color-neutral-900)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 'calc(var(--space-8) * 2)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-neutral-600)' }}>{t('sources.label')}</span>
          <div style={{ display: 'flex', gap: 'calc(var(--space-8) * 1.6)', flexWrap: 'wrap', fontSize: 14, color: 'var(--color-neutral-500)' }}>
            {items.map((label, i) => (
              <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <i className={`ph ${ICONS[i]}`} style={{ color: 'var(--color-accent-400)' }} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: 'calc(var(--space-8) * 1.5) 0', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <span style={{ textAlign: 'center', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-neutral-600)' }}>{t('ticker.label')}</span>
        <div className="ticker">
          <div className="ticker__track">
            {[...LOGOS, ...LOGOS].map((logo, i) => (
              <div key={`${logo.name}-${i}`} style={{ width: 150, height: 48, flex: 'none', opacity: 0.7 }} aria-hidden={i >= LOGOS.length}>
                <ImageSlot src={logo.src} label={t('ticker.logo')} alt={logo.name} rounded />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
