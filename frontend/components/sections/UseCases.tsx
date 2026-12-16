import { useTranslations } from 'next-intl';
import Reveal from '@/components/effects/Reveal';
import ImageSlot from '@/components/ui/ImageSlot';
import SectionHeading from '@/components/ui/SectionHeading';

type UseCase = { title: string; body: string; tags: [string, string]; image: string };
const ICONS = ['ph-buildings', 'ph-battery-charging', 'ph-plug-charging'];
// Add real photos in /public/images and reference them here.
const IMAGES: (string | undefined)[] = [undefined, undefined, undefined];

export default function UseCases() {
  const t = useTranslations('useCases');
  const items = t.raw('items') as UseCase[];
  return (
    <section className="section section--flush">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} titleWidth="20ch" />
        <div className="grid-auto">
          {items.map((it, i) => (
            <Reveal key={it.title} index={i} className="card elev-sm" style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
              <div style={{ height: 210 }}><ImageSlot src={IMAGES[i]} label={it.image} /></div>
              <div style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <i className={`ph ${ICONS[i]}`} style={{ color: 'var(--color-accent)' }} />{it.title}
                </span>
                <span className="card-body" style={{ color: 'var(--color-neutral-400)' }}>{it.body}</span>
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-2)' }}>
                  <span className="tag tag-accent">{it.tags[0]}</span>
                  <span className="tag tag-outline">{it.tags[1]}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
