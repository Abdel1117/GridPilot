import { useTranslations } from 'next-intl';
import SectionHeading from '@/components/ui/SectionHeading';

type Row = { label: string; gp: string; sheets: string; bms: string };

export default function Comparison() {
  const t = useTranslations('compare');
  const rows = t.raw('rows') as Row[];
  const center = { textAlign: 'center' } as const;
  return (
    <section className="section">
      <div className="container">
        <SectionHeading kicker={t('kicker')} title={t('title')} titleWidth="22ch" />
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>{t('capability')}</th>
                <th style={center}>GridPilot</th>
                <th style={center}>{t('sheets')}</th>
                <th style={center}>{t('bms')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <td>{r.label}</td>
                  <td style={{ ...center, color: 'var(--color-accent-300)' }}>{r.gp}</td>
                  <td style={{ ...center, color: 'var(--color-neutral-600)' }}>{r.sheets}</td>
                  <td style={{ ...center, color: 'var(--color-neutral-600)' }}>{r.bms}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
