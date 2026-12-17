"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";

export function CartSummary() {
  const { totalQuantity, subtotal } = useCart();

  return (
    <aside className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:sticky lg:top-28">
      <h2 className="mb-4 text-xl font-extrabold text-brand-purple">
        ملخص السلة
      </h2>

      <div className="space-y-3 border-b border-brand-border pb-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-brand-text-secondary">عدد المنتجات</span>
          <span className="font-bold text-brand-text">{totalQuantity}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-brand-text-secondary">المجموع الفرعي</span>
          <span className="font-bold text-brand-text">
            {formatPrice(subtotal)}
          </span>
        </div>
      </div>

      <div className="my-4 flex items-center justify-between">
        <span className="text-base font-bold text-brand-text">الإجمالي</span>
        <span className="text-2xl font-extrabold text-brand-orange">
          {formatPrice(subtotal)}
        </span>
      </div>

      <div className="space-y-2.5">
        <Link href="/checkout" className="block">
          <Button size="lg" className="w-full gap-2">
            <span>إتمام الطلب</span>
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
        </Link>

        <Link href="/products" className="block">
          <Button variant="outline" size="default" className="w-full gap-2">
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>متابعة التسوق</span>
          </Button>
        </Link>
      </div>
    </aside>
  );
}
