import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  OrdersManager,
  type OrderSummaryRow,
  type OrdersStats,
} from "@/components/admin/orders-manager";
import { ORDER_STATUSES } from "@/lib/orders";
import { requireAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "إدارة الطلبات",
};

interface AdminOrdersPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
    sort?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 10;

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const admin = await requireAdminUser();
  const params = await searchParams;
  const supabase = await createClient();

  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status =
    typeof params.status === "string" &&
    ORDER_STATUSES.includes(params.status as (typeof ORDER_STATUSES)[number])
      ? params.status
      : "all";
  const from = typeof params.from === "string" ? params.from : "";
  const to = typeof params.to === "string" ? params.to : "";
  const sort: "newest" | "oldest" =
    params.sort === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const fromIdx = (page - 1) * PAGE_SIZE;
  const toIdx = fromIdx + PAGE_SIZE - 1;

  let ordersQuery = supabase
    .from("orders")
    .select("*, order_items(id)", { count: "exact" });

  if (q) {
    const safeQ = q.replace(/[,%()]/g, "");
    ordersQuery = ordersQuery.or(
      `order_number.ilike.%${safeQ}%,customer_name.ilike.%${safeQ}%,customer_phone.ilike.%${safeQ}%`
    );
  }

  if (status !== "all") {
    ordersQuery = ordersQuery.eq("status", status);
  }

  if (from) {
    ordersQuery = ordersQuery.gte("created_at", `${from}T00:00:00.000Z`);
  }

  if (to) {
    ordersQuery = ordersQuery.lte("created_at", `${to}T23:59:59.999Z`);
  }

  ordersQuery = ordersQuery
    .order("created_at", { ascending: sort === "oldest" })
    .range(fromIdx, toIdx);

  const [{ data: ordersData, count }, { data: statsData }] = await Promise.all([
    ordersQuery,
    supabase.rpc("get_orders_stats"),
  ]);

  const stats: OrdersStats = statsData?.[0] ?? {
    total_orders: 0,
    pending_orders: 0,
    confirmed_orders: 0,
    processing_orders: 0,
    completed_orders: 0,
    cancelled_orders: 0,
    total_order_value: 0,
  };

  const orders: OrderSummaryRow[] = (ordersData ?? []).map((row) => {
    const { order_items, ...orderFields } = row as typeof row & {
      order_items?: { id: string }[];
    };
    return {
      ...orderFields,
      itemCount: Array.isArray(order_items) ? order_items.length : 0,
    };
  });

  return (
    <AdminShell adminEmail={admin.email}>
      <OrdersManager
        orders={orders}
        stats={stats}
        totalFilteredCount={count ?? 0}
        currentPage={page}
        pageSize={PAGE_SIZE}
        initialQuery={q}
        initialStatus={status}
        initialFrom={from}
        initialTo={to}
        initialSort={sort}
      />
    </AdminShell>
  );
}
