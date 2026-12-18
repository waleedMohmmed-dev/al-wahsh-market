"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Store,
  Tag,
} from "lucide-react";
import { AdminLogoutButton } from "@/components/admin/admin-logout-button";
import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

const ADMIN_NAV_LINKS = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/categories", label: "الأقسام", icon: FolderTree },
  { href: "/admin/offers", label: "العروض", icon: Tag },
  { href: "/admin/orders", label: "الطلبات", icon: ClipboardList },
] as const;

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-brand-bg py-6 sm:py-8">
      <PageContainer className="space-y-6">
        <div className="rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-4 border-b border-brand-border pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="soft-purple" className="gap-1.5">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  <span>لوحة الإدارة — أسواق الوحش</span>
                </Badge>
              </div>
              <p className="text-sm text-brand-text-secondary">
                المسؤول:{" "}
                <span dir="ltr" className="font-bold text-brand-text">
                  {adminEmail}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-purple transition-colors hover:bg-brand-purple-soft"
              >
                <Store className="size-4" aria-hidden="true" />
                <span>عرض المتجر</span>
              </Link>
              <AdminLogoutButton />
            </div>
          </div>

          <nav
            aria-label="تنقل لوحة الإدارة"
            className="mt-4 flex flex-wrap items-center gap-2"
          >
            {ADMIN_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive =
                "exact" in item && item.exact
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors",
                    isActive
                      ? "bg-brand-orange text-white shadow-xs"
                      : "bg-brand-muted-bg/70 text-brand-text hover:bg-brand-purple-soft hover:text-brand-purple"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {children}
      </PageContainer>
    </div>
  );
}
