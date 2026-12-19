import { getTranslations } from "next-intl/server";
import { setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { JsonLd } from "@/components/seo/json-ld";
import { SERVICES } from "@/content/services";
import { servicesJsonLd } from "@/lib/structured-data";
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
  const t = await getTranslations("Services");
  const services = SERVICES.map(({ id }) => ({
    name: t(`items.${id}.title`),
    description: t(`items.${id}.desc`),
  }));

  return (
    <>
      <JsonLd data={servicesJsonLd(services)} />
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
