import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { OffersManager } from "@/components/admin/offers-manager";
import { requireAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "إدارة العروض",
};

export default async function AdminOffersPage() {
  const admin = await requireAdminUser();
  const supabase = await createClient();

  const [{ data: offers }, { data: products }] = await Promise.all([
    supabase
      .from("offers")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, price")
      .order("display_order", { ascending: true }),
  ]);

  return (
    <AdminShell adminEmail={admin.email}>
      <OffersManager offers={offers ?? []} products={products ?? []} />
    </AdminShell>
  );
}
