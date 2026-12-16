'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

type Item = { q: string; a: string };

export default function Faq() {
  const t = useTranslations('faq');
  const items = t.raw('items') as Item[];
  const [open, setOpen] = useState<number>(0);
  const uid = useId();

  return (
    <section id="faq" className="section">
      <div className="container split-faq">
        <div>
          <span className="card-kicker">{t('kicker')}</span>
          <h2 className="h2" style={{ maxWidth: '14ch' }}>{t('title')}</h2>
          <p style={{ fontSize: 15, color: 'var(--color-neutral-500)', margin: 0 }}>
            {t('more')} <a href="#demo">{t('moreLink')}</a>.
          </p>
        </div>
        <div>
          {items.map((it, i) => {
            const isOpen = open === i;
            const panelId = `${uid}-${i}`;
            return (
              <div key={it.q} className="faq-item">
                <button type="button" className="faq-q" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? -1 : i)}>
                  <span>{it.q}</span>
                  <i className="ph ph-plus" aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 305, damping: 33 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className="faq-a">{it.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
