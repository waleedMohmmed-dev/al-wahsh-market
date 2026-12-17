import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, PhoneCall, ShoppingBag, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO } from "@/data/business";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-brand-border bg-white py-8 sm:py-12 lg:py-14">
      <div
        className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-brand-orange/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-brand-purple/10 blur-3xl"
        aria-hidden="true"
      />

      <PageContainer>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-orange/30 bg-brand-orange-soft px-3.5 py-1.5 text-xs font-bold text-brand-orange sm:text-sm">
              <Sparkles className="size-4" aria-hidden="true" />
              <span>{BUSINESS_INFO.brandArabic} • {BUSINESS_INFO.sloganSecondary}</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-brand-purple sm:text-4xl lg:text-5xl">
              كل اللي يحتاجه البيت{" "}
              <span className="text-brand-orange">وأكثر</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-brand-text-secondary sm:text-lg">
              كل احتياجات بيتك في مكان واحد، اختار منتجاتك واطلب بسهولة،
              وهنوصلك لحد باب البيت.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/products">
                <Button size="lg" className="gap-2 text-base">
                  <ShoppingBag className="size-5" aria-hidden="true" />
                  <span>تسوق الآن</span>
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Button>
              </Link>

              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2 border-brand-purple/25 text-brand-purple hover:bg-brand-purple-soft"
                >
                  <PhoneCall className="size-4" aria-hidden="true" />
                  <span>تواصل معنا</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-brand-border bg-brand-muted-bg shadow-lg">
              <Image
                src="/images/hero-groceries.jpg"
                alt="تشكيلة منتجات السوبر ماركت من أسواق الوحش"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
