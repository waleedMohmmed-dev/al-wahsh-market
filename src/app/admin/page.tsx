import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  Package,
  PackageX,
  Sparkles,
  Tag,
  TrendingUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCatalogProducts } from "@/lib/catalog";
import { requireAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "لوحة الإدارة",
  description: "لوحة تحكم إدارة متجر أسواق الوحش.",
};

export default async function AdminDashboardPage() {
  const admin = await requireAdminUser();
  const supabase = await createClient();

  const [
    unavailableProductsRes,
    featuredProductsRes,
    bestSellerProductsRes,
    discountedProductsRes,
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_available", false),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_featured", true),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_best_seller", true),
    getCatalogProducts()
      .then((products) => ({
        count: products.filter(
          (product) =>
            product.oldPrice !== undefined && product.oldPrice > product.price
        ).length,
        error: null,
      }))
      .catch((error: unknown) => ({ count: null, error })),
  ]);

  const hasError = Boolean(
    unavailableProductsRes.error ||
    featuredProductsRes.error ||
    bestSellerProductsRes.error ||
    discountedProductsRes.error
  );

  const stats = [
    {
      label: "المنتجات غير المتوفرة",
      value: unavailableProductsRes.count ?? 0,
      icon: PackageX,
      href: "/admin/products",
      tone: "bg-red-50 text-red-700",
    },
    {
      label: "المنتجات المميزة",
      value: featuredProductsRes.count ?? 0,
      icon: Sparkles,
      href: "/admin/products",
      tone: "bg-brand-purple-soft text-brand-purple",
    },
    {
      label: "الأكثر طلباً",
      value: bestSellerProductsRes.count ?? 0,
      icon: TrendingUp,
      href: "/admin/products",
      tone: "bg-brand-purple-soft text-brand-purple",
    },
    {
      label: "المنتجات اللي عليها خصم",
      value: discountedProductsRes.count ?? 0,
      icon: Tag,
      href: "/admin/products",
      tone: "bg-orange-50 text-orange-700",
    },
  ];

  return (
    <AdminShell adminEmail={admin.email}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-brand-purple sm:text-3xl">
              مرحباً بك في لوحة إدارة أسواق الوحش
            </h1>
            <p className="mt-1 text-sm text-brand-text-secondary">
              ملخص مباشر لبيانات المتجر من قاعدة البيانات.
            </p>
          </div>
        </div>

        {hasError ? (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-destructive"
          >
            <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            <span>تعذر تحميل بعض الإحصائيات من قاعدة البيانات.</span>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group rounded-2xl border border-brand-border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div
                    className={`flex size-10 items-center justify-center rounded-xl ${stat.tone}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                </div>
                <p className="text-2xl font-extrabold text-brand-text sm:text-3xl">
                  {stat.value.toLocaleString("ar-EG")}
                </p>
                <p className="mt-1 text-xs font-semibold text-brand-text-secondary group-hover:text-brand-purple sm:text-sm">
                  {stat.label}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            href="/admin/products"
            className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs transition-colors hover:border-brand-orange"
          >
            <Package
              className="mb-3 size-6 text-brand-orange"
              aria-hidden="true"
            />
            <h2 className="text-lg font-bold text-brand-purple">
              إدارة المنتجات
            </h2>
            <p className="mt-1 text-sm text-brand-text-secondary">
              إضافة وتعديل وحذف المنتجات وإدارة صورها وأسعارها.
            </p>
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
