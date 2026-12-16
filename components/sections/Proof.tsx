import { useTranslations } from 'next-intl';
import CountUp from '@/components/effects/CountUp';
import Reveal from '@/components/effects/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import type { StatKind } from '@/lib/format';

type Quote = { quote: string; who: string };
// Placeholder results — replace with real pilot data before launch.
const FIGURES: { to: number; kind: StatKind }[] = [
  { to: 18, kind: 'neg-pct' },
  { to: 62, kind: 'tonnes' },
  { to: 100, kind: 'pct' },
];

export default function Proof() {
  const t = useTranslations('proof');
  const items = t.raw('items') as Quote[];
  return (
    <section id="proof" className="section">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} titleWidth="20ch" />
        <div className="grid-auto">
          {items.map((q, i) => (
            <Reveal key={q.who} index={i} className="card elev-sm" style={{ padding: 'var(--space-8)', gap: 'var(--space-6)' }}>
              <CountUp to={FIGURES[i].to} kind={FIGURES[i].kind} style={{ fontSize: 38 }} />
              <span className="card-body" style={{ color: 'var(--color-neutral-300)' }}>{q.quote}</span>
              <span className="card-meta">{q.who}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
