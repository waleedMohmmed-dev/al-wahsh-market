import type { Metadata } from "next";
import { Tag } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductGrid } from "@/components/products/product-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { getOfferProducts } from "@/data/offers";

export const metadata: Metadata = {
  title: "عروض أسواق الوحش",
  description: "اكتشف أحدث عروض وتخفيضات أسواق الوحش على المنتجات المختارة.",
};

export default function OffersPage() {
  const offers = getOfferProducts();

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-orange/25 bg-brand-orange-soft/60 p-6 sm:p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-3 py-1 text-xs font-bold text-white">
            <Tag className="size-3.5" aria-hidden="true" />
            <span>عروض وتخفيضات</span>
          </div>
          <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
            عروض أسواق الوحش
          </h1>
          <p className="text-base text-brand-text-secondary">
            وفّر أكثر مع عروضنا المختارة على المنتجات الأساسية لبيتك.
          </p>
        </div>
        <div className="rounded-2xl bg-white px-5 py-3 text-center shadow-xs">
          <span className="block text-2xl font-extrabold text-brand-orange">
            {offers.length}
          </span>
          <span className="text-xs font-semibold text-brand-text-secondary">
            منتج عليه عرض
          </span>
        </div>
      </div>

      {offers.length > 0 ? (
        <ProductGrid products={offers} />
      ) : (
        <EmptyState
          title="لا توجد عروض متاحة حالياً"
          description="تصفح جميع منتجاتنا لاكتشاف احتياجات بيتك اليومية."
          actionLabel="تصفح المنتجات"
          actionHref="/products"
        />
      )}
    </PageContainer>
  );
}
