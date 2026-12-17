import { PageContainer } from "@/components/layout/page-container";
import { ProductGrid } from "@/components/products/product-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { getOfferProducts } from "@/data/offers";

export function OffersSection() {
  const offers = getOfferProducts().slice(0, 8);

  if (offers.length === 0) return null;

  return (
    <section className="bg-brand-orange-soft/45 py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="عروض أسواق الوحش"
          subtitle="تخفيضات مميزة على منتجات مختارة"
          href="/offers"
          linkLabel="كل العروض"
        />
        <ProductGrid products={offers} className="xl:grid-cols-4" />
      </PageContainer>
    </section>
  );
}
