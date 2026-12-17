import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductsCatalog } from "@/components/products/products-catalog";
import { getCategories, getCategoryById } from "@/data/categories";
import { getProductsByCategory } from "@/data/products";

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const category = getCategoryById(id);

  if (!category) {
    return { title: "القسم غير موجود" };
  }

  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CategoryDetailPage({
  params,
}: CategoryPageProps) {
  const { id } = await params;
  const category = getCategoryById(id);

  if (!category) {
    notFound();
  }

  const categoryProducts = getProductsByCategory(category.id);
  const categories = getCategories();

  return (
    <PageContainer className="py-8 sm:py-12">
      <nav
        aria-label="مسار الصفحة"
        className="mb-4 flex items-center gap-1.5 text-sm text-brand-text-secondary"
      >
        <Link href="/" className="hover:text-brand-purple">
          الرئيسية
        </Link>
        <ChevronLeft className="size-4" aria-hidden="true" />
        <Link href="/categories" className="hover:text-brand-purple">
          الأقسام
        </Link>
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span className="font-semibold text-brand-text">{category.name}</span>
      </nav>

      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
          {category.name}
        </h1>
        <p className="text-base text-brand-text-secondary">
          {category.description}
        </p>
      </div>

      <ProductsCatalog
        products={categoryProducts}
        categories={categories}
        hideCategoryFilter
      />
    </PageContainer>
  );
}
