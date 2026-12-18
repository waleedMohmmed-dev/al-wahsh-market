import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductsManager } from "@/components/admin/products-manager";
import { requireAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "إدارة المنتجات",
};

export default async function AdminProductsPage() {
  const admin = await requireAdminUser();
  const supabase = await createClient();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("id, name")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductsManager
        products={products ?? []}
        categories={categories ?? []}
      />
    </AdminShell>
  );
}
