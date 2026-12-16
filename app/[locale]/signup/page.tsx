import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import SignupWizard from '@/components/signup/SignupWizard';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { title: t('signupTitle') };
}

export default function SignupPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  return <SignupWizard />;
}
