import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import SignupWizard from '@/components/signup/SignupWizard';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('signupTitle') };
}

export default async function SignupPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SignupWizard />;
}
