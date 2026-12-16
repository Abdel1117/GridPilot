import { setRequestLocale } from 'next-intl/server';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import SourceBand from '@/components/sections/SourceBand';
import EnergyFlow from '@/components/sections/EnergyFlow';
import SavingsCalculator from '@/components/sections/SavingsCalculator';
import PlatformBento from '@/components/sections/PlatformBento';
import CostOfWaiting from '@/components/sections/CostOfWaiting';
import HowItWorks from '@/components/sections/HowItWorks';
import StatBand from '@/components/sections/StatBand';
import UseCases from '@/components/sections/UseCases';
import Proof from '@/components/sections/Proof';
import Comparison from '@/components/sections/Comparison';
import Faq from '@/components/sections/Faq';
import FinalCta from '@/components/sections/FinalCta';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Header />
      <main>
        <Hero />
        <SourceBand />
        <EnergyFlow />
        <SavingsCalculator />
        <PlatformBento />
        <CostOfWaiting />
        <HowItWorks />
        <StatBand />
        <UseCases />
        <Proof />
        <Comparison />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
