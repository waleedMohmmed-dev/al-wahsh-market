export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeVariant: "soft" | "soft-purple" | "secondary" | "success" | "outline" }
> = {
  pending: { label: "قيد الانتظار", badgeVariant: "soft" },
  confirmed: { label: "تم التأكيد", badgeVariant: "soft-purple" },
  processing: { label: "قيد التجهيز", badgeVariant: "secondary" },
  completed: { label: "مكتمل", badgeVariant: "success" },
  cancelled: { label: "ملغي", badgeVariant: "outline" },
};

export function getOrderStatusLabel(status: string): string {
  return ORDER_STATUS_META[status as OrderStatus]?.label ?? status;
}

export function getOrderStatusBadgeVariant(status: string) {
  return ORDER_STATUS_META[status as OrderStatus]?.badgeVariant ?? "outline";
}
