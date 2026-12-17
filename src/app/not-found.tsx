import Link from "next/link";
import { Home, ShoppingBag } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageContainer className="py-16 sm:py-24">
      <div className="mx-auto max-w-lg rounded-3xl border border-brand-border bg-white p-8 text-center shadow-xs sm:p-12">
        <p className="mb-2 text-6xl font-extrabold text-brand-orange">404</p>
        <h1 className="mb-3 text-2xl font-extrabold text-brand-purple sm:text-3xl">
          الصفحة غير موجودة
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-brand-text-secondary sm:text-base">
          عذراً، الصفحة أو المنتج الذي تبحث عنه غير متوفر أو تم نقله.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/">
            <Button size="lg" variant="secondary" className="gap-2">
              <Home className="size-4" aria-hidden="true" />
              <span>العودة للرئيسية</span>
            </Button>
          </Link>
          <Link href="/products">
            <Button size="lg" className="gap-2">
              <ShoppingBag className="size-4" aria-hidden="true" />
              <span>تصفح المنتجات</span>
            </Button>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
