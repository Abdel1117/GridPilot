'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import { register } from '@/lib/api';

type Form = {
  firstName: string; lastName: string; email: string; password: string;
  orgName: string; size: string; industry: string;
  siteName: string; siteAddress: string; assets: string[]; spend: string; terms: boolean;
};
const EMPTY: Form = { firstName: '', lastName: '', email: '', password: '', orgName: '', size: '', industry: '', siteName: '', siteAddress: '', assets: [], spend: '', terms: false };
// The values below are the ones the API expects (backend/app/models/types.py).
const SIZES = ['1-10', '11-50', '51-250', '250+'];
const INDUSTRIES = ['offices', 'retail', 'industry', 'logistics', 'hospitality', 'public', 'energy', 'other'];
const ASSETS = [['buildings', 'ph-buildings'], ['batteries', 'ph-battery-charging'], ['ev', 'ph-plug-charging']] as const;
const SPENDS = ['lt50', '50-150', '150-500', 'gt500'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sizeLabel = (size: string) => size.replace('-', '–');

// Switching language remounts the page, so the draft lives outside the component.
// Memory only, never browser storage: it holds a password.
let draft = { step: 1, done: false, form: EMPTY };

type ControlProps = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true };

/** A single control with its label. `children` receives the props that tie the two together. */
function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': error ? true : undefined })}
      {note ? <div id={`${id}-note`} className={error ? 'field-note field-note--error' : 'field-note'}>{note}</div> : null}
    </div>
  );
}

/** A set of choice buttons under one label. */
function ChoiceGroup({ label, hint, columns, children }: { label: string; hint?: string; columns: number; children: ReactNode }) {
  const id = useId();
  return (
    <div className="field" role="group" aria-labelledby={id} aria-describedby={hint ? `${id}-note` : undefined}>
      <span id={id} className="field-label">{label}</span>
      {hint ? <div id={`${id}-note`} className="field-note" style={{ margin: '0 0 var(--space-3)' }}>{hint}</div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))`, gap: 'var(--space-3)' }}>{children}</div>
    </div>
  );
}

/** Takes the focus when the step changes, so keyboard and screen-reader users follow along. */
function StepTitle({ focus, children }: { focus: boolean; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus();
  }, [focus]);
  return <h1 ref={ref} tabIndex={-1} style={{ fontSize: 32, margin: 'var(--space-3) 0', outline: 'none' }}>{children}</h1>;
}

export default function SignupWizard() {
  const t = useTranslations('signup');
  const [step, setStep] = useState(draft.step);
  const [done, setDone] = useState(draft.done);
  const [f, setF] = useState<Form>(draft.form);
  const [moved, setMoved] = useState(false);
  const [emailLeft, setEmailLeft] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<'sendFailed' | 'sendInvalid' | null>(null);
  // What the API said about an address. It holds until the address changes.
  const [refused, setRefused] = useState<{ email: string; reason: 'emailUsed' | 'emailInvalid' } | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    draft = { step, done, form: done ? { ...EMPTY, firstName: f.firstName } : f };
  }, [step, done, f]);

  const email = f.email.trim();
  const emailRefused = refused?.email === email ? refused.reason : null;
  const emailOk = EMAIL.test(email) && !emailRefused;
  const emailError = emailRefused ?? (emailLeft && email && !emailOk ? 'emailInvalid' : null);
  const canNext =
    step === 1 ? !!f.firstName.trim() && emailOk && f.password.length >= 8 && /\d/.test(f.password)
    : step === 2 ? !!f.orgName.trim() && !!f.size
    : step === 3 ? !!f.siteName.trim() && f.assets.length > 0
    : f.terms;

  const goTo = (n: number) => { setMoved(true); setFailure(null); setStep(n); };
  const create = async () => {
    setSending(true);
    setFailure(null);
    const result = await register({
      account: { first_name: f.firstName.trim(), last_name: f.lastName.trim() || null, email, password: f.password },
      organization: { name: f.orgName.trim(), size: f.size, industry: f.industry || null },
      site: { name: f.siteName.trim(), address: f.siteAddress.trim() || null, assets: f.assets, annual_spend: f.spend || null },
      accept_terms: f.terms,
    });
    setSending(false);
    if (result.status === 'created') setDone(true);
    else if (result.status === 'email-used' || (result.status === 'invalid' && result.fields.includes('account.email'))) {
      setRefused({ email, reason: result.status === 'invalid' ? 'emailInvalid' : 'emailUsed' });
      goTo(1);
    } else setFailure(result.status === 'invalid' ? 'sendInvalid' : 'sendFailed');
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canNext || sending) return;
    if (step === 4) void create(); else goTo(step + 1);
  };

  const steps = t.raw('steps') as { title: string; subtitle: string }[];
  const cur = done ? 5 : step;
  const assetLabel = (k: string) => t(`assets.${k}.label`);

  return (
    <div className="signup">
      <aside className="signup__aside">
        <div className="glow" aria-hidden style={{ background: 'radial-gradient(120% 70% at 0% 0%, var(--color-accent-900) 0%, transparent 65%)' }} />
        <svg viewBox="0 0 420 200" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 200, opacity: 0.5, pointerEvents: 'none' }}>
          <path d="M0 150 C 60 150, 90 90, 150 95 S 240 160, 300 120 S 380 60, 420 80" fill="none" stroke="var(--color-accent-800)" strokeWidth="1.5" />
          <path d="M0 150 C 60 150, 90 90, 150 95 S 240 160, 300 120 S 380 60, 420 80" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray="90 1110" strokeLinecap="round" style={{ animation: 'gp-trace 8s linear infinite' }} />
        </svg>
        <Link href="/" className="brand" style={{ position: 'relative', fontSize: 20 }}>
          <i className="ph ph-lightning" style={{ color: 'var(--color-accent)', fontSize: 20 }} />GridPilot
        </Link>
        <ol style={{ position: 'relative', listStyle: 'none', padding: 0, margin: 'calc(var(--space-8) * 2.5) 0 0' }}>
          {steps.map((s, i) => {
            const n = i + 1, isDone = n < cur, active = n === cur;
            return (
              <li key={s.title} style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }} aria-current={active ? 'step' : undefined}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-heading)', fontSize: 13, transition: 'all .3s ease',
                    border: `1.5px solid ${isDone || active ? 'var(--color-accent)' : 'var(--color-neutral-700)'}`,
                    background: isDone ? 'var(--color-accent)' : active ? 'var(--color-accent-900)' : 'transparent',
                    color: isDone ? 'var(--color-bg)' : active ? 'var(--color-accent-200)' : 'var(--color-neutral-500)',
                  }}>{isDone ? '✓' : n}</div>
                  {n < 4 ? <div style={{ width: 1.5, height: 44, background: isDone ? 'var(--color-accent)' : 'var(--color-neutral-800)', transition: 'background .3s ease' }} /> : null}
                </div>
                <div style={{ paddingTop: 6 }}>
                  <div style={{ fontSize: 14, color: isDone || active ? 'var(--color-text)' : 'var(--color-neutral-500)' }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-500)', marginTop: 2 }}>{s.subtitle}</div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="card" style={{ position: 'relative', marginTop: 'auto', padding: 'var(--space-6)', gap: 'var(--space-3)', background: 'color-mix(in srgb, var(--color-bg) 60%, transparent)', border: '1px solid var(--color-neutral-800)' }}>
          <span style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--color-neutral-300)' }}>{t('quote')}</span>
          <span className="card-meta">{t('quoteWho')}</span>
        </div>
      </aside>

      <main className="signup__main">
        <div style={{ width: '100%', maxWidth: 520 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)' }}>
            <span className="card-kicker">{done ? null : t('stepOf', { n: step })}</span>
            <LanguageSwitcher />
          </div>

          <form onSubmit={submit} noValidate>
            <AnimatePresence mode="wait">
              <motion.div
                key={done ? 'done' : step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {done ? (
                  <div className="card elev-md" style={{ marginTop: 'var(--space-6)', padding: 'calc(var(--space-8) * 1.25)', alignItems: 'center', textAlign: 'center', gap: 'var(--space-4)', position: 'relative', overflow: 'hidden' }}>
                    <div className="glow" aria-hidden style={{ background: 'radial-gradient(80% 60% at 50% 0%, var(--color-accent-900) 0%, transparent 70%)' }} />
                    <div style={{ position: 'relative', width: 60, height: 60, borderRadius: '50%', background: 'var(--color-accent-900)', border: '1px solid var(--color-accent-600)', color: 'var(--color-accent-200)', fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className="ph ph-check" /></div>
                    <h2 style={{ position: 'relative', fontSize: 24, margin: 0 }}>{t('doneTitle', { name: f.firstName || t('doneFallbackName') })}</h2>
                    <p style={{ position: 'relative', fontSize: 14, color: 'var(--color-neutral-400)', margin: 0, lineHeight: 1.6, maxWidth: '40ch' }}>{t('doneBody')}</p>
                  </div>
                ) : (
                  <>
                    <StepTitle focus={moved}>{t(`s${step}Title`)}</StepTitle>
                    <p style={{ fontSize: 15, color: 'var(--color-neutral-400)', margin: '0 0 calc(var(--space-8) * 1.25)', lineHeight: 1.6 }}>{t(`s${step}Desc`)}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                      {step === 1 && (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'var(--space-4)' }}>
                            <Field label={t('firstName')}>{(c) => <input {...c} className="input" autoComplete="given-name" maxLength={100} placeholder="Marie" value={f.firstName} onChange={(e) => set('firstName', e.target.value)} />}</Field>
                            <Field label={t('lastName')}>{(c) => <input {...c} className="input" autoComplete="family-name" maxLength={100} placeholder="Dupont" value={f.lastName} onChange={(e) => set('lastName', e.target.value)} />}</Field>
                          </div>
                          <Field label={t('email')} error={emailError ? t(emailError) : undefined}>{(c) => <input {...c} className="input" type="email" autoComplete="email" maxLength={254} placeholder="marie@company.com" value={f.email} onChange={(e) => set('email', e.target.value)} onBlur={() => setEmailLeft(true)} />}</Field>
                          <Field label={t('password')} hint={t('passwordHint')}>{(c) => <input {...c} className="input" type="password" autoComplete="new-password" maxLength={128} placeholder={t('passwordPh')} value={f.password} onChange={(e) => set('password', e.target.value)} />}</Field>
                        </>
                      )}
                      {step === 2 && (
                        <>
                          <Field label={t('orgName')}>{(c) => <input {...c} className="input" autoComplete="organization" maxLength={200} placeholder="Acme Industries" value={f.orgName} onChange={(e) => set('orgName', e.target.value)} />}</Field>
                          <ChoiceGroup label={t('size')} columns={4}>
                            {SIZES.map((s) => <button key={s} type="button" className="choice" aria-pressed={f.size === s} onClick={() => set('size', s)}>{sizeLabel(s)}</button>)}
                          </ChoiceGroup>
                          <Field label={t('industry')}>
                            {(c) => (
                              <select {...c} className="input" value={f.industry} onChange={(e) => set('industry', e.target.value)}>
                                <option value="">{t('industryPh')}</option>
                                {INDUSTRIES.map((k) => <option key={k} value={k}>{t(`industries.${k}`)}</option>)}
                              </select>
                            )}
                          </Field>
                        </>
                      )}
                      {step === 3 && (
                        <>
                          <Field label={t('siteName')}>{(c) => <input {...c} className="input" placeholder={t('sitePh')} maxLength={200} value={f.siteName} onChange={(e) => set('siteName', e.target.value)} />}</Field>
                          <Field label={t('address')}>{(c) => <input {...c} className="input" autoComplete="street-address" maxLength={300} placeholder="12 rue de la République, 69002 Lyon" value={f.siteAddress} onChange={(e) => set('siteAddress', e.target.value)} />}</Field>
                          <ChoiceGroup label={t('manage')} hint={t('manageHint')} columns={3}>
                            {ASSETS.map(([k, icon]) => {
                              const on = f.assets.includes(k);
                              return (
                                <button key={k} type="button" className="choice" aria-pressed={on}
                                  onClick={() => set('assets', on ? f.assets.filter((a) => a !== k) : [...f.assets, k])}
                                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4) var(--space-3)' }}>
                                  <i className={`ph ${icon}`} style={{ fontSize: 20, color: on ? 'var(--color-accent)' : 'var(--color-neutral-500)' }} />
                                  <span style={{ fontSize: 14 }}>{assetLabel(k)}</span>
                                  <span style={{ fontSize: 11, color: 'var(--color-neutral-500)' }}>{t(`assets.${k}.hint`)}</span>
                                </button>
                              );
                            })}
                          </ChoiceGroup>
                          <Field label={t('spend')} hint={t('spendHint')}>
                            {(c) => (
                              <select {...c} className="input" value={f.spend} onChange={(e) => set('spend', e.target.value)}>
                                <option value="">{t('spendPh')}</option>
                                {SPENDS.map((k) => <option key={k} value={k}>{t(`spends.${k}`)}</option>)}
                              </select>
                            )}
                          </Field>
                        </>
                      )}
                      {step === 4 && (
                        <>
                          {[
                            [t('reviewAccount'), [f.firstName, f.lastName].filter(Boolean).join(' '), f.email],
                            [t('reviewOrg'), f.orgName, [f.size && t('employees', { size: sizeLabel(f.size) }), t('asAdmin')].filter(Boolean).join(' · ')],
                            [t('reviewSite'), f.siteName, [f.siteAddress, f.assets.map(assetLabel).join(', ')].filter(Boolean).join(' · ')],
                          ].map(([kicker, title, detail]) => (
                            <div key={kicker} className="card elev-sm" style={{ padding: 'var(--space-6)', gap: 'var(--space-1)' }}>
                              <span className="card-kicker">{kicker}</span>
                              <span className="card-title" style={{ fontSize: 15, marginTop: 'var(--space-2)' }}>{title || '—'}</span>
                              <span style={{ fontSize: 13, color: 'var(--color-neutral-400)' }}>{detail || '—'}</span>
                            </div>
                          ))}
                          <label style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start', fontSize: 13, color: 'var(--color-neutral-400)', lineHeight: 1.5, cursor: 'pointer' }}>
                            <input type="checkbox" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} style={{ marginTop: 3, accentColor: 'var(--color-accent)', width: 16, height: 16 }} />
                            <span>{t.rich('terms', { terms: (c) => <a href="#">{c}</a>, privacy: (c) => <a href="#">{c}</a> })}</span>
                          </label>
                        </>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {failure && !done ? <p role="alert" className="field-note field-note--error" style={{ margin: 'var(--space-6) 0 0' }}>{t(failure)}</p> : null}

            {!done && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', marginTop: 'calc(var(--space-8) * 1.25)' }}>
                {step > 1 ? (
                  <button type="button" className="btn btn-ghost" style={{ whiteSpace: 'nowrap' }} disabled={sending} onClick={() => goTo(step - 1)}>{t('back')}</button>
                ) : (
                  <span style={{ fontSize: 13, color: 'var(--color-neutral-500)' }}>{t('haveAccount')} <a href="#">{t('signIn')}</a></span>
                )}
                <button type="submit" className="btn btn-primary btn-lg" disabled={!canNext || sending} style={{ flex: 'none' }}>
                  {sending ? t('sending') : step === 4 ? t('create') : t('next')}
                </button>
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
