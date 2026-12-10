import { setRequestLocale } from "next-intl/server";
import { HeroSection } from "@/components/sections/hero-section";
import { ManifestoSection } from "@/components/sections/manifesto-section";
import { WorkSection } from "@/components/sections/work-section";
import { ServicesSection } from "@/components/sections/services-section";
import { ProcessSection } from "@/components/sections/process-section";
import { StackSection } from "@/components/sections/stack-section";
import { CompanySection } from "@/components/sections/company-section";
import { ClosingSection } from "@/components/sections/closing-section";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <WorkSection />
      <ServicesSection />
      <ProcessSection />
      <StackSection />
      <CompanySection />
      <ClosingSection />
    </>
  );
}
