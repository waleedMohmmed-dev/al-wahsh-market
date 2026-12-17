"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "جميع المنتجات" },
  { href: "/categories", label: "الأقسام" },
  { href: "/offers", label: "العروض" },
  { href: "/contact", label: "تواصل معنا" },
] as const;

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
      {NAV_LINKS.map((link) => {
        const isActive =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
              isActive
                ? "bg-brand-purple-soft text-brand-purple"
                : "text-brand-text hover:bg-brand-muted-bg hover:text-brand-purple"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
