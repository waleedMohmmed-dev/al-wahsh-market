import { PageContainer } from "@/components/layout/page-container";
import { ProductGrid } from "@/components/products/product-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { getFeaturedProducts } from "@/data/products";

export function FeaturedProducts() {
  const featured = getFeaturedProducts().slice(0, 8);

  return (
    <section className="bg-white py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="منتجات مميزة"
          subtitle="مختارات أسواق الوحش من المنتجات الأساسية لكل بيت"
          href="/products"
          linkLabel="جميع المنتجات"
        />
        <ProductGrid products={featured} className="xl:grid-cols-4" />
      </PageContainer>
    </section>
  );
}
