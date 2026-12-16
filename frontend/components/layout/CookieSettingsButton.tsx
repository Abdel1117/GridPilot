'use client';

import { useTranslations } from 'next-intl';
import { CONSENT_OPEN_EVENT } from '@/lib/consent';

/** Reopens the cookie preferences, so a choice can be changed at any time. */
export default function CookieSettingsButton() {
  const t = useTranslations('footer');
  return (
    <button type="button" className="link-button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}>
      {t('cookies')}
    </button>
  );
}
