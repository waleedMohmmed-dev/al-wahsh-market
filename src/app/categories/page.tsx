import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { CategoryGrid } from "@/components/shared/category-grid";
import { getCategories } from "@/data/categories";

export const metadata: Metadata = {
  title: "الأقسام",
  description: "تصفح جميع أقسام السوبر ماركت في أسواق الوحش.",
};

export default function CategoriesPage() {
  const categories = getCategories();

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
          الأقسام
        </h1>
        <p className="text-base text-brand-text-secondary">
          اختر القسم المناسب لتصفح المنتجات بسهولة.
        </p>
      </div>

      <CategoryGrid categories={categories} />
    </PageContainer>
  );
}
