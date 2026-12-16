import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const t = useTranslations('nav');
  const links = [
    ['platform', '#platform'],
    ['impact', '#impact'],
    ['savings', '#calculator'],
    ['results', '#proof'],
    ['faq', '#faq'],
  ] as const;

  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <i className="ph ph-lightning" style={{ color: 'var(--color-accent)', fontSize: 20 }} />
        GridPilot
      </Link>
      <nav className="site-nav">
        <div className="site-nav__links">
          {links.map(([key, href]) => (
            <a key={key} href={href}>{t(key)}</a>
          ))}
        </div>
        <LanguageSwitcher />
        <Link href="/signup" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
          {t('trial')}
        </Link>
      </nav>
    </header>
  );
}
