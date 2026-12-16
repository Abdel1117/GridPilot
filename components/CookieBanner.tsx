'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CONSENT_OPEN_EVENT, readConsent, saveConsent, type Consent } from '@/lib/consent';

const NONE: Consent = { essential: true, analytics: false, marketing: false };
const ALL: Consent = { essential: true, analytics: true, marketing: true };
const CATS = ['essential', 'analytics', 'marketing'] as const;
const neverChanges = () => () => {};

/** Asks for consent on the first visit, once the choice has expired, or when the footer link is used. See `lib/consent.ts`. */
export default function CookieBanner() {
  // The saved choice only exists in the browser: render nothing on the server.
  const inBrowser = useSyncExternalStore(neverChanges, () => true, () => false);
  return inBrowser ? <Banner /> : null;
}

function Banner() {
  const t = useTranslations('cookies');
  const [decided, setDecided] = useState(() => readConsent() !== null);
  const [view, setView] = useState<'simple' | 'prefs'>('simple');
  const [prefs, setPrefs] = useState<Consent>(() => readConsent() ?? NONE);
  const [toast, setToast] = useState('');
  const dialog = useRef<HTMLDivElement>(null);
  const [reopened, setReopened] = useState(0);

  useEffect(() => {
    const reopen = () => {
      setPrefs(readConsent() ?? NONE);
      setView('prefs');
      setDecided(false);
      setToast('');
      setReopened((n) => n + 1);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  // The panel sits at the end of the page: bring keyboard users to it when they asked for it.
  useEffect(() => {
    if (reopened) dialog.current?.focus();
  }, [reopened]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  const decide = (p: Consent, msg: string) => {
    setPrefs(p);
    setDecided(true);
    setToast(msg);
    saveConsent(p);
  };

  return (
    <>
      <AnimatePresence>
        {!decided && (
          <motion.div
            key="banner"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 305, damping: 33 }}
            style={{ position: 'fixed', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', padding: 'var(--space-6)', zIndex: 100 }}
          >
            <div ref={dialog} tabIndex={-1} role="dialog" aria-live="polite" aria-label={t('title')} className="card elev-lg" style={{ width: '100%', maxWidth: 960, padding: 0, gap: 0, border: '1px solid var(--color-neutral-800)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', position: 'relative' }}>
              <div style={{ height: 1, background: 'var(--color-accent)' }} />
              <div className="glow" aria-hidden style={{ background: 'radial-gradient(60% 120% at 0% 0%, var(--color-accent-900) 0%, transparent 60%)', opacity: 0.7 }} />
              <div style={{ position: 'relative', padding: 'var(--space-8)' }}>
                {view === 'simple' ? (
                  <div style={{ display: 'flex', gap: 'var(--space-8)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'var(--color-accent-900)', border: '1px solid var(--color-accent-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <i className="ph ph-cookie" style={{ fontSize: 22, color: 'var(--color-accent-200)' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 260 }}>
                      <div className="card-title" style={{ marginBottom: 'var(--space-2)' }}>{t('title')}</div>
                      <p style={{ fontSize: 14, color: 'var(--color-neutral-400)', margin: 0, lineHeight: 1.6 }}>{t('body')} <a href="#" style={{ textDecoration: 'underline' }}>{t('policy')}</a></p>
                    </div>
                    <div className="row" style={{ gap: 'var(--space-3)' }}>
                      <button type="button" className="btn btn-ghost" onClick={() => setView('prefs')}>{t('customize')}</button>
                      <button type="button" className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={() => decide(NONE, t('toastEssential'))}>{t('refuseAll')}</button>
                      <button type="button" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={() => decide(ALL, t('toastAll'))}>{t('acceptAll')}</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                    <div>
                      <div className="card-title" style={{ marginBottom: 'var(--space-2)' }}>{t('prefsTitle')}</div>
                      <p style={{ fontSize: 14, color: 'var(--color-neutral-400)', margin: 0, lineHeight: 1.6 }}>{t('prefsBody')}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      {CATS.map((k) => {
                        const required = k === 'essential';
                        const on = required || prefs[k];
                        return (
                          <div key={k} style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'center', padding: 'var(--space-4) var(--space-6)', borderRadius: 'var(--radius-md)', transition: 'all .2s ease', border: `1px solid ${on ? 'var(--color-accent-700)' : 'var(--color-neutral-800)'}`, background: on ? 'color-mix(in srgb, var(--color-accent-900) 55%, transparent)' : 'transparent' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                <span style={{ fontSize: 14 }}>{t(`categories.${k}.title`)}</span>
                                {required ? <span className="tag tag-accent">{t('always')}</span> : null}
                              </div>
                              <div style={{ fontSize: 13, color: 'var(--color-neutral-500)', marginTop: 'var(--space-1)', lineHeight: 1.5 }}>{t(`categories.${k}.desc`)}</div>
                            </div>
                            <button type="button" role="switch" className="switch" aria-checked={on} disabled={required}
                              aria-label={t('toggle', { name: t(`categories.${k}.title`) })}
                              onClick={() => !required && setPrefs((p) => ({ ...p, [k]: !p[k] }))} />
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-ghost" onClick={() => setView('simple')}>{t('back')}</button>
                      <div className="row" style={{ gap: 'var(--space-3)' }}>
                        <button type="button" className="btn btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={() => decide(NONE, t('toastEssential'))}>{t('refuseAll')}</button>
                        <button type="button" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={() => decide(prefs, t('toastSaved'))}>{t('save')}</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            className="elev-md"
            initial={{ y: 20, opacity: 0, x: '-50%' }}
            animate={{ y: 0, opacity: 1, x: '-50%' }}
            exit={{ y: 20, opacity: 0, x: '-50%' }}
            style={{ position: 'fixed', bottom: 'var(--space-6)', left: '50%', zIndex: 100, display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) var(--space-6)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', border: '1px solid var(--color-neutral-800)', fontSize: 14 }}
          >
            <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--color-accent)', color: 'var(--color-bg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}><i className="ph ph-check" /></span>
            <span>{toast}</span>
            <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))} style={{ font: 'inherit', fontSize: 13, background: 'transparent', color: 'var(--color-accent-300)', border: 0, cursor: 'pointer', textDecoration: 'underline' }}>{t('reopen')}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
