import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { ProductsCatalog } from "@/components/products/products-catalog";
import { getCatalogCategories, getCatalogProducts } from "@/lib/catalog";
import type { ProductSortOption } from "@/types/product";

export const metadata: Metadata = {
  title: "جميع المنتجات",
  description: "اكتشف كل احتياجات بيتك من منتجات أسواق الوحش.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sort?: string;
  }>;
}

const VALID_SORTS: ProductSortOption[] = [
  "most-popular",
  "newest",
  "price-asc",
  "price-desc",
];

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getCatalogProducts(),
    getCatalogCategories(),
  ]);

  const initialQuery = typeof params.q === "string" ? params.q : "";
  const initialCategoryId =
    typeof params.category === "string" &&
    categories.some((c) => c.id === params.category)
      ? params.category
      : "all";
  const initialSort: ProductSortOption = VALID_SORTS.includes(
    params.sort as ProductSortOption
  )
    ? (params.sort as ProductSortOption)
    : "most-popular";

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
          جميع المنتجات
        </h1>
        <p className="text-base text-brand-text-secondary">
          اكتشف كل احتياجات بيتك من منتجات أسواق الوحش.
        </p>
      </div>

      <ProductsCatalog
        products={products}
        categories={categories}
        initialQuery={initialQuery}
        initialCategoryId={initialCategoryId}
        initialSort={initialSort}
      />
    </PageContainer>
  );
}
