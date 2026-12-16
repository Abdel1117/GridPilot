import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { routing, type Locale } from '@/i18n/routing';
import FluxCursor from '@/components/effects/FluxCursor';
import CookieBanner from '@/components/CookieBanner';
import '@phosphor-icons/web/regular';
import '../globals.css';

// Downloaded at build time and served from our own domain: no visitor data goes to Google.
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('title'),
    description: t('description'),
    alternates: { languages: { fr: '/fr', en: '/en' } },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    // data-scroll-behavior: page changes jump to the top, only in-page anchors scroll smoothly.
    <html lang={locale} className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
          <CookieBanner />
          <FluxCursor />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
