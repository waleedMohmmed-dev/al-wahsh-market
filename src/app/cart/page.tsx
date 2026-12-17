"use client";

import { ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CartItem } from "@/components/cart/cart-item";
import { CartSummary } from "@/components/cart/cart-summary";
import { PageContainer } from "@/components/layout/page-container";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

export default function CartPage() {
  const { items, isHydrated, clearCart } = useCart();

  const handleClear = () => {
    clearCart();
    toast.info("تم تفريغ سلة التسوق");
  };

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
            سلة التسوق
          </h1>
          <p className="text-sm text-brand-text-secondary sm:text-base">
            راجع منتجاتك وعدّل الكميات قبل إرسال الطلب عبر واتساب.
          </p>
        </div>

        {isHydrated && items.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClear}
            className="gap-1.5 text-destructive hover:bg-red-50 hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span>تفريغ السلة</span>
          </Button>
        ) : null}
      </div>

      {!isHydrated ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-2xl bg-brand-muted-bg" />
          <div className="h-28 animate-pulse rounded-2xl bg-brand-muted-bg" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="سلتك لسه فاضية!"
          description="اكتشف منتجاتنا وابدأ التسوق."
          actionLabel="تصفح المنتجات"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))}
          </div>

          <div className="lg:col-span-4">
            <CartSummary />
          </div>
        </div>
      )}
    </PageContainer>
  );
}
