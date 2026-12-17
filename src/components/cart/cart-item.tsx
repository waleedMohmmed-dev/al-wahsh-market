"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { QuantitySelector } from "@/components/cart/quantity-selector";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { calculateItemTotal } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import type { CartItem as CartItemType } from "@/types/cart";

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCart();
  const { product, quantity } = item;
  const lineTotal = calculateItemTotal(item);

  const handleRemove = () => {
    removeItem(product.id);
    toast.info(`تمت إزالة "${product.name}" من السلة`);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Link
          href={`/products/${product.id}`}
          className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-brand-muted-bg/40 p-2"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="80px"
            className="object-contain p-1.5"
          />
        </Link>

        <div className="space-y-1">
          <Link
            href={`/products/${product.id}`}
            className="text-base font-bold text-brand-text transition-colors hover:text-brand-purple"
          >
            {product.name}
          </Link>
          <p className="text-sm text-brand-text-secondary">
            سعر الوحدة:{" "}
            <span className="font-semibold text-brand-text">
              {formatPrice(product.price)}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-brand-border pt-3 sm:border-t-0 sm:pt-0">
        <QuantitySelector
          quantity={quantity}
          onIncrease={() => increaseQuantity(product.id)}
          onDecrease={() => {
            if (quantity <= 1) {
              handleRemove();
              return;
            }
            decreaseQuantity(product.id);
          }}
        />

        <div className="flex items-center gap-3">
          <div className="text-end">
            <span className="block text-xs text-brand-text-secondary">
              الإجمالي
            </span>
            <span className="text-base font-extrabold text-brand-orange">
              {formatPrice(lineTotal)}
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleRemove}
            aria-label={`إزالة ${product.name}`}
            className="text-destructive hover:bg-red-50 hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
