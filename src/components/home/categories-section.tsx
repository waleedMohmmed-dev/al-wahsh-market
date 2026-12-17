import { PageContainer } from "@/components/layout/page-container";
import { CategoryGrid } from "@/components/shared/category-grid";
import { SectionHeading } from "@/components/shared/section-heading";
import { getCategories } from "@/data/categories";

export function CategoriesSection() {
  const categories = getCategories();

  return (
    <section className="py-10 sm:py-14">
      <PageContainer>
        <SectionHeading
          title="تسوق حسب القسم"
          subtitle="اختر القسم المناسب وتصفح جميع المنتجات بسهولة"
          href="/categories"
          linkLabel="كل الأقسام"
        />
        <CategoryGrid categories={categories} />
      </PageContainer>
    </section>
  );
}
