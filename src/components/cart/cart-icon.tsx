"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

interface CartIconProps {
  className?: string;
}

export function CartIcon({ className }: CartIconProps) {
  const { totalQuantity, isHydrated } = useCart();

  return (
    <Link
      href="/cart"
      aria-label={`سلة التسوق (${isHydrated ? totalQuantity : 0} منتجات)`}
      className={cn(
        "relative inline-flex h-10 items-center gap-2 rounded-xl border border-brand-border bg-white px-3 text-sm font-semibold text-brand-text transition-colors hover:border-brand-orange hover:bg-brand-orange-soft/50",
        className
      )}
    >
      <ShoppingCart className="size-5 text-brand-purple" aria-hidden="true" />
      <span className="hidden sm:inline">السلة</span>
      <span
        className={cn(
          "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-none transition-transform",
          isHydrated && totalQuantity > 0
            ? "bg-brand-orange text-white"
            : "bg-brand-muted-bg text-brand-text-secondary"
        )}
      >
        {isHydrated ? totalQuantity : 0}
      </span>
    </Link>
  );
}
