"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductGrid } from "@/components/products/product-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchBar } from "@/components/shared/search-bar";
import { Button } from "@/components/ui/button";
import { sortProducts } from "@/data/products";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/category";
import type { Product, ProductSortOption } from "@/types/product";

interface ProductsCatalogProps {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
  initialCategoryId?: string;
  initialSort?: ProductSortOption;
  hideCategoryFilter?: boolean;
}

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: "most-popular", label: "الأكثر طلباً" },
  { value: "newest", label: "الأحدث" },
  { value: "price-asc", label: "السعر من الأقل للأعلى" },
  { value: "price-desc", label: "السعر من الأعلى للأقل" },
];

export function ProductsCatalog({
  products,
  categories,
  initialQuery = "",
  initialCategoryId = "all",
  initialSort = "most-popular",
  hideCategoryFilter = false,
}: ProductsCatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [sortBy, setSortBy] = useState<ProductSortOption>(initialSort);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (
        !hideCategoryFilter &&
        selectedCategory !== "all" &&
        product.categoryId !== selectedCategory
      ) {
        return false;
      }

      if (normalizedQuery.length > 0) {
        const categoryName = categoryMap.get(product.categoryId) ?? "";
        const haystack =
          `${product.name} ${product.description} ${categoryName}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }

      return true;
    });

    return sortProducts(filtered, sortBy);
  }, [
    products,
    hideCategoryFilter,
    selectedCategory,
    query,
    categoryMap,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    (!hideCategoryFilter && selectedCategory !== "all") ||
    sortBy !== "most-popular";

  const handleClearFilters = () => {
    setQuery("");
    if (!hideCategoryFilter) {
      setSelectedCategory("all");
    }
    setSortBy("most-popular");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 lg:max-w-md">
            <SearchBar value={query} onChange={setQuery} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="size-4 text-brand-purple"
                aria-hidden="true"
              />
              <label
                htmlFor="sort-select"
                className="text-sm font-semibold text-brand-text"
              >
                ترتيب حسب:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
                className="h-10 rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-brand-text focus:border-brand-purple focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="gap-1.5 text-brand-orange hover:bg-brand-orange-soft"
              >
                <X className="size-4" aria-hidden="true" />
                <span>مسح الفلاتر</span>
              </Button>
            ) : null}
          </div>
        </div>

        {!hideCategoryFilter ? (
          <div
            className="mt-4 flex flex-wrap gap-2 border-t border-brand-border pt-4"
            role="group"
            aria-label="تصفية حسب القسم"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                selectedCategory === "all"
                  ? "bg-brand-purple text-white"
                  : "bg-brand-muted-bg text-brand-text hover:bg-brand-purple-soft hover:text-brand-purple"
              )}
            >
              الكل
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm",
                  selectedCategory === category.id
                    ? "bg-brand-purple text-white"
                    : "bg-brand-muted-bg text-brand-text hover:bg-brand-purple-soft hover:text-brand-purple"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between text-sm text-brand-text-secondary">
        <p>
          عدد النتائج:{" "}
          <span className="font-bold text-brand-purple">
            {filteredProducts.length}
          </span>{" "}
          منتج
        </p>
      </div>

      {filteredProducts.length > 0 ? (
        <ProductGrid products={filteredProducts} />
      ) : (
        <EmptyState
          title="لم نجد منتجات مطابقة"
          description="جرب البحث بكلمة أخرى أو قم بمسح الفلاتر لعرض جميع المنتجات المتوفرة."
          actionLabel="مسح الفلاتر"
          onAction={handleClearFilters}
        />
      )}
    </div>
  );
}
