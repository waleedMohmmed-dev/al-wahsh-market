import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { requireAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "إدارة الأقسام",
};

export default async function AdminCategoriesPage() {
  const admin = await requireAdminUser();
  const supabase = await createClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("products").select("category_id"),
  ]);

  const counts = new Map<string, number>();
  for (const p of products ?? []) {
    counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  }

  const enriched = (categories ?? []).map((c) => ({
    ...c,
    productCount: counts.get(c.id) ?? 0,
  }));

  return (
    <AdminShell adminEmail={admin.email}>
      <CategoriesManager categories={enriched} />
    </AdminShell>
  );
}
