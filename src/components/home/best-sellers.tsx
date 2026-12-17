import { PageContainer } from "@/components/layout/page-container";
import { ProductGrid } from "@/components/products/product-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { getBestSellerProducts } from "@/data/products";

export function BestSellers() {
  const bestSellers = getBestSellerProducts().slice(0, 8);

  return (
    <section className="py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="الأكثر طلباً"
          subtitle="المنتجات التي يطلبها عملاؤنا باستمرار"
          href="/products?sort=most-popular"
          linkLabel="عرض المزيد"
        />
        <ProductGrid products={bestSellers} className="xl:grid-cols-4" />
      </PageContainer>
    </section>
  );
}
