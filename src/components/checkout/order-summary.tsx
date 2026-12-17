"use client";

import { useCart } from "@/hooks/use-cart";
import { calculateItemTotal } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";

export function OrderSummary() {
  const { items, subtotal, totalQuantity } = useCart();

  return (
    <aside className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:sticky lg:top-28">
      <h2 className="mb-4 text-xl font-extrabold text-brand-purple">
        ملخص الطلب
      </h2>

      <ul className="divide-y divide-brand-border">
        {items.map((item) => {
          const lineTotal = calculateItemTotal(item);
          return (
            <li
              key={item.product.id}
              className="flex items-start justify-between gap-3 py-3 text-sm"
            >
              <div className="space-y-0.5">
                <p className="font-bold text-brand-text">{item.product.name}</p>
                <p className="text-xs text-brand-text-secondary">
                  الكمية: {item.quantity} × {formatPrice(item.product.price)}
                </p>
              </div>
              <span className="shrink-0 font-bold text-brand-text">
                {formatPrice(lineTotal)}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 space-y-2 border-t border-brand-border pt-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-brand-text-secondary">إجمالي القطع</span>
          <span className="font-bold text-brand-text">{totalQuantity}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-brand-text-secondary">المجموع الفرعي</span>
          <span className="font-bold text-brand-text">
            {formatPrice(subtotal)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-brand-border pt-4">
        <span className="text-base font-bold text-brand-text">
          إجمالي الطلب
        </span>
        <span className="text-2xl font-extrabold text-brand-orange">
          {formatPrice(subtotal)}
        </span>
      </div>
    </aside>
  );
}
