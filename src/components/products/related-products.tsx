import { ProductGrid } from "@/components/products/product-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Product } from "@/types/product";

interface RelatedProductsProps {
  products: Product[];
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) return null;

  return (
    <section className="mt-12">
      <SectionHeading
        title="منتجات ذات صلة"
        subtitle="قد تهمك هذه المنتجات أيضاً"
      />
      <ProductGrid products={products} className="xl:grid-cols-4" />
    </section>
  );
}
