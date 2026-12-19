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

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, slug, price, old_price, image_url, description, unit")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductsManager
        products={products ?? []}
        loadError={
          error ? "تعذر تحميل قائمة المنتجات. حاول تحديث الصفحة." : undefined
        }
      />
    </AdminShell>
  );
}
