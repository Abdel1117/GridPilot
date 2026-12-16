import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('footer');
  return (
    <footer
      style={{
        padding: 'var(--space-8) calc(var(--space-8) * 2)',
        borderTop: '1px solid var(--color-neutral-900)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-6)', flexWrap: 'wrap',
      }}
    >
      <span style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>© {new Date().getFullYear()} GridPilot</span>
      <div style={{ display: 'flex', gap: 'var(--space-8)', fontSize: 13 }}>
        <a href="#">{t('privacy')}</a>
        <a href="#">{t('terms')}</a>
        <a href="#">{t('contact')}</a>
      </div>
    </footer>
  );
}
