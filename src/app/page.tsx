import type { Metadata } from "next";
import { BestSellers } from "@/components/home/best-sellers";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { HeroSection } from "@/components/home/hero-section";
import { OffersSection } from "@/components/home/offers-section";
import { PromotionalBanner } from "@/components/home/promotional-banner";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { BUSINESS_INFO } from "@/data/business";

export const metadata: Metadata = {
  title: `${BUSINESS_INFO.brandArabic} — ${BUSINESS_INFO.sloganShort}`,
  description:
    "كل احتياجات بيتك في مكان واحد، اختار منتجاتك واطلب بسهولة، وهنوصلك لحد باب البيت.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedProducts />
      <OffersSection />
      <BestSellers />
      <WhyChooseUs />
      <PromotionalBanner />
    </>
  );
}
