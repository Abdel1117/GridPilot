import { useTranslations } from 'next-intl';
import Reveal from '@/components/effects/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

type Step = { title: string; body: string };
const ICONS = ['ph-plugs-connected', 'ph-waveform', 'ph-lightning', 'ph-leaf'];
const BORDERS = ['var(--color-accent)', 'var(--color-accent-700)', 'var(--color-accent-800)', 'var(--color-neutral-800)'];

export default function HowItWorks() {
  const t = useTranslations('how');
  const steps = t.raw('steps') as Step[];
  return (
    <section id="how" className="section">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} titleWidth="20ch" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 'var(--space-6)' }}>
          {steps.map((s, i) => (
            <Reveal key={s.title} index={i} style={{ paddingTop: 'var(--space-6)', borderTop: `2px solid ${BORDERS[i]}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontFamily: 'var(--font-heading)', fontSize: 13, color: 'var(--color-accent-300)', marginBottom: 'var(--space-4)' }}>
                <i className={`ph ${ICONS[i]}`} />{t('step')} {String(i + 1).padStart(2, '0')}
              </div>
              <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>{s.title}</div>
              <p style={{ fontSize: 14, color: 'var(--color-neutral-500)', margin: 0, lineHeight: 1.6 }}>{s.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
