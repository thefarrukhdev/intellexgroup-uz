import { setRequestLocale } from "next-intl/server";
import { ArchitecturalBackdrop, BlueprintSeam } from "@/components/ui/architectural-backdrop";
import { HeroSection } from "@/components/sections/hero-section";
import { ProductsSection } from "@/components/sections/products-section";
import { ServicesSection } from "@/components/sections/services-section";
import { ProcessSection } from "@/components/sections/process-section";
import { AboutSection } from "@/components/sections/about-section";
import { PartnershipSection } from "@/components/sections/partnership-section";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <ArchitecturalBackdrop>
      <HeroSection />
      <BlueprintSeam />
      <ProductsSection />
      <BlueprintSeam />
      <ServicesSection />
      <BlueprintSeam />
      <ProcessSection />
      <BlueprintSeam />
      <AboutSection />
      <BlueprintSeam />
      <PartnershipSection />
    </ArchitecturalBackdrop>
  );
}
