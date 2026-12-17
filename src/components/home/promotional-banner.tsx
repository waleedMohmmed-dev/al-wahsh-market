import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

export function PromotionalBanner() {
  return (
    <section className="py-6 sm:py-10">
      <PageContainer>
        <div className="relative overflow-hidden rounded-3xl bg-brand-purple px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
          <div
            className="pointer-events-none absolute -top-16 -left-16 size-56 rounded-full bg-brand-orange/25 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                اطلب نجيلك لحد باب البيت
              </h2>
              <p className="text-base text-white/85 sm:text-lg">
                تسوق احتياجات بيتك بكل سهولة.
              </p>
            </div>

            <Link href="/products" className="shrink-0">
              <Button size="lg" className="gap-2 text-base shadow-md">
                <ShoppingBag className="size-5" aria-hidden="true" />
                <span>ابدأ التسوق الآن</span>
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
