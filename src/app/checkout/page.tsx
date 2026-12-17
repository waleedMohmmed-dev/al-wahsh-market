"use client";

import { ShoppingBag } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderSummary } from "@/components/checkout/order-summary";
import { PageContainer } from "@/components/layout/page-container";
import { EmptyState } from "@/components/shared/empty-state";
import { useCart } from "@/hooks/use-cart";

export default function CheckoutPage() {
  const { items, isHydrated } = useCart();

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 space-y-1">
        <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
          إتمام الطلب
        </h1>
        <p className="text-sm text-brand-text-secondary sm:text-base">
          أكمل بياناتك وسيتم تحويلك إلى واتساب لإرسال تفاصيل طلبك مباشرة.
        </p>
      </div>

      {!isHydrated ? (
        <div className="h-80 animate-pulse rounded-2xl bg-brand-muted-bg" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="سلتك لسه فاضية!"
          description="أضف منتجات إلى سلة التسوق أولاً لتتمكن من إتمام الطلب."
          actionLabel="تصفح المنتجات"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CheckoutForm />
          </div>
          <div className="lg:col-span-5">
            <OrderSummary />
          </div>
        </div>
      )}
    </PageContainer>
  );
}
