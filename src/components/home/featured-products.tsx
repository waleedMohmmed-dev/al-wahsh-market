import { PageContainer } from "@/components/layout/page-container";
import { ProductGrid } from "@/components/products/product-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { getCatalogFeaturedProducts } from "@/lib/catalog";

export async function FeaturedProducts() {
  const products = await getCatalogFeaturedProducts();

  return (
    <section className="bg-white py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="المنتجات"
          subtitle="تصفح منتجات أسواق الوحش الأساسية لكل بيت"
          href="/products"
          linkLabel="جميع المنتجات"
        />
        <ProductGrid products={products} className="xl:grid-cols-4" />
      </PageContainer>
    </section>
  );
}
