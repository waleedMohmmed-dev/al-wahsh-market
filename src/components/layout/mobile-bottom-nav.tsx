"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutGrid,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
  Tag,
} from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/products", label: "المنتجات", icon: ShoppingBag },
  { href: "/categories", label: "الأقسام", icon: LayoutGrid },
  { href: "/offers", label: "العروض", icon: Tag },
  { href: "/cart", label: "السلة", icon: ShoppingCart, showCartBadge: true },
  { href: "/contact", label: "تواصل", icon: MessageCircle },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { totalQuantity, isHydrated } = useCart();

  return (
    <nav
      aria-label="شريط التنقل السريع للجوال"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-border bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(37,33,44,0.08)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-6 items-center">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors",
                isActive
                  ? "text-brand-orange"
                  : "text-brand-text-secondary hover:text-brand-purple"
              )}
            >
              {isActive ? (
                <span
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-orange"
                  aria-hidden="true"
                />
              ) : null}

              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className={cn(
                    "size-5 transition-transform",
                    isActive ? "scale-110 text-brand-orange" : "text-brand-purple"
                  )}
                  aria-hidden="true"
                />
                {"showCartBadge" in item &&
                item.showCartBadge &&
                isHydrated &&
                totalQuantity > 0 ? (
                  <span className="absolute -top-1.5 -left-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[10px] font-bold leading-4 text-white">
                    {totalQuantity > 99 ? "99+" : totalQuantity}
                  </span>
                ) : null}
              </span>

              <span className="truncate leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
