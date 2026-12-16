import { setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { HeroSection } from "@/features/home/sections/hero-section";
import { ManifestoSection } from "@/features/home/sections/manifesto-section";
import { WorkSection } from "@/features/home/sections/work-section";
import { ServicesSection } from "@/features/home/sections/services-section";
import { ProcessSection } from "@/features/home/sections/process-section";
import { StackSection } from "@/features/home/sections/stack-section";
import { CompanySection } from "@/features/home/sections/company-section";
import { TeamSection } from "@/features/home/sections/team-section";
import { ClosingSection } from "@/features/home/sections/closing-section";

export default async function HomePage({ params }: LocalePageProps) {
  await setPageLocale(params);

  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <WorkSection />
      <ServicesSection />
      <ProcessSection />
      <StackSection />
      <CompanySection />
      <TeamSection />
      <ClosingSection />
    </>
  );
}
