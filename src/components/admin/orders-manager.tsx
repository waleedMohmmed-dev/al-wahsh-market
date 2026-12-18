"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ClipboardList,
  Eye,
  Loader2,
  MessageCircle,
  PackageCheck,
  RefreshCw,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  getOrderDetailsAction,
  updateOrderStatusAction,
  type OrderWithItems,
} from "@/app/admin/orders/actions";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchBar } from "@/components/shared/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getOrderStatusBadgeVariant,
  getOrderStatusLabel,
  ORDER_STATUSES,
} from "@/lib/orders";
import { formatPrice } from "@/lib/utils";
import { buildAdminOrderWhatsAppUrl } from "@/lib/whatsapp";
import type { Tables } from "@/types/supabase";

export interface OrderSummaryRow extends Tables<"orders"> {
  itemCount: number;
}

export interface OrdersStats {
  total_orders: number;
  pending_orders: number;
  confirmed_orders: number;
  processing_orders: number;
  completed_orders: number;
  cancelled_orders: number;
  total_order_value: number;
}

interface OrdersManagerProps {
  orders: OrderSummaryRow[];
  stats: OrdersStats;
  totalFilteredCount: number;
  currentPage: number;
  pageSize: number;
  initialQuery: string;
  initialStatus: string;
  initialFrom: string;
  initialTo: string;
  initialSort: "newest" | "oldest";
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrdersManager({
  orders,
  stats,
  totalFilteredCount,
  currentPage,
  pageSize,
  initialQuery,
  initialStatus,
  initialFrom,
  initialTo,
  initialSort,
}: OrdersManagerProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [fromDate, setFromDate] = useState(initialFrom);
  const [toDate, setToDate] = useState(initialTo);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">(initialSort);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] =
    useState<OrderWithItems | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));

  const applyFilters = (overrides?: {
    q?: string;
    status?: string;
    from?: string;
    to?: string;
    sort?: "newest" | "oldest";
    page?: number;
  }) => {
    const params = new URLSearchParams();
    const nextQ = overrides?.q !== undefined ? overrides.q : query;
    const nextStatus =
      overrides?.status !== undefined ? overrides.status : statusFilter;
    const nextFrom = overrides?.from !== undefined ? overrides.from : fromDate;
    const nextTo = overrides?.to !== undefined ? overrides.to : toDate;
    const nextSort =
      overrides?.sort !== undefined ? overrides.sort : sortOrder;
    const nextPage = overrides?.page ?? 1;

    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "all") params.set("status", nextStatus);
    if (nextFrom) params.set("from", nextFrom);
    if (nextTo) params.set("to", nextTo);
    if (nextSort !== "newest") params.set("sort", nextSort);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleClearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setFromDate("");
    setToDate("");
    setSortOrder("newest");
    router.push(pathname);
  };

  const handleOpenDetails = async (orderId: string) => {
    setDetailsOpen(true);
    setLoadingDetails(true);
    setSelectedOrderDetails(null);

    try {
      const res = await getOrderDetailsAction(orderId);
      if (!res.success || !res.data) {
        toast.error(res.error ?? "تعذر تحميل تفاصيل الطلب");
        setDetailsOpen(false);
        return;
      }
      setSelectedOrderDetails(res.data);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    if (updatingOrderId) return;

    if (nextStatus === "cancelled") {
      const confirmed = window.confirm(
        "هل أنت متأكد من إلغاء هذا الطلب؟"
      );
      if (!confirmed) return;
    }

    setUpdatingOrderId(orderId);
    try {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.success) {
        toast.error(res.error ?? "تعذر تحديث حالة الطلب");
        return;
      }
      toast.success(
        `تم تحديث حالة الطلب إلى "${getOrderStatusLabel(nextStatus)}"`
      );
      if (selectedOrderDetails && selectedOrderDetails.order.id === orderId) {
        setSelectedOrderDetails({
          ...selectedOrderDetails,
          order: {
            ...selectedOrderDetails.order,
            status: nextStatus,
            updated_at: new Date().toISOString(),
          },
        });
      }
      router.refresh();
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const statCards = [
    {
      label: "إجمالي الطلبات",
      value: stats.total_orders,
      icon: ClipboardList,
      tone: "bg-brand-purple-soft text-brand-purple",
    },
    {
      label: "قيد الانتظار",
      value: stats.pending_orders,
      icon: Clock,
      tone: "bg-brand-orange-soft text-brand-orange",
    },
    {
      label: "تم التأكيد",
      value: stats.confirmed_orders,
      icon: CheckCircle2,
      tone: "bg-brand-purple-soft text-brand-purple",
    },
    {
      label: "قيد التجهيز",
      value: stats.processing_orders,
      icon: PackageCheck,
      tone: "bg-brand-purple-soft text-brand-purple",
    },
    {
      label: "مكتمل",
      value: stats.completed_orders,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "ملغي",
      value: stats.cancelled_orders,
      icon: XCircle,
      tone: "bg-red-50 text-red-700",
    },
  ];

  const hasFilters =
    Boolean(initialQuery) ||
    initialStatus !== "all" ||
    Boolean(initialFrom) ||
    Boolean(initialTo) ||
    initialSort !== "newest";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-purple sm:text-3xl">
            إدارة الطلبات
          </h1>
          <p className="mt-1 text-sm text-brand-text-secondary">
            متابعة طلبات العملاء وتحديث حالاتها والتواصل عبر واتساب.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => router.refresh()}
          className="gap-2"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          <span>تحديث</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-brand-border bg-white p-4 shadow-xs"
            >
              <div
                className={`mb-2 inline-flex size-9 items-center justify-center rounded-xl ${card.tone}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <p className="text-xl font-extrabold text-brand-text">
                {card.value.toLocaleString("ar-EG")}
              </p>
              <p className="text-xs font-semibold text-brand-text-secondary">
                {card.label}
              </p>
            </div>
          );
        })}

        <div className="col-span-2 rounded-2xl border border-brand-orange/30 bg-brand-orange-soft/50 p-4 shadow-xs sm:col-span-3 lg:col-span-1">
          <div className="mb-2 inline-flex size-9 items-center justify-center rounded-xl bg-brand-orange text-white">
            <Wallet className="size-4" aria-hidden="true" />
          </div>
          <p className="text-lg font-extrabold text-brand-orange">
            {formatPrice(Number(stats.total_order_value))}
          </p>
          <p className="text-[11px] font-semibold text-brand-text-secondary">
            إجمالي قيمة الطلبات (غير الملغاة)
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-brand-border bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={() => applyFilters({ q: query, page: 1 })}
              placeholder="بحث برقم الطلب، اسم العميل، أو الهاتف..."
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="تصفية حسب الحالة"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                applyFilters({ status: e.target.value, page: 1 });
              }}
              className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-brand-text focus:border-brand-purple focus:outline-none"
            >
              <option value="all">كل الحالات</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {getOrderStatusLabel(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <Input
              type="date"
              aria-label="من تاريخ"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                applyFilters({ from: e.target.value, page: 1 });
              }}
            />
          </div>

          <div className="md:col-span-2">
            <Input
              type="date"
              aria-label="إلى تاريخ"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                applyFilters({ to: e.target.value, page: 1 });
              }}
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="الترتيب"
              value={sortOrder}
              onChange={(e) => {
                const val = e.target.value as "newest" | "oldest";
                setSortOrder(val);
                applyFilters({ sort: val, page: 1 });
              }}
              className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm font-medium text-brand-text focus:border-brand-purple focus:outline-none"
            >
              <option value="newest">الأحدث أولاً</option>
              <option value="oldest">الأقدم أولاً</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => applyFilters({ q: query, page: 1 })}
            >
              بحث
            </Button>
            {hasFilters ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleClearFilters}
                className="gap-1 text-brand-orange"
              >
                <X className="size-4" aria-hidden="true" />
                <span>مسح الفلاتر</span>
              </Button>
            ) : null}
          </div>

          <span className="text-xs text-brand-text-secondary">
            إجمالي النتائج: {totalFilteredCount}
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="لا توجد طلبات مطابقة"
          description={
            hasFilters
              ? "جرب تعديل الفلاتر أو مسحها لعرض جميع الطلبات."
              : "ستظهر طلبات العملاء هنا بمجرد إرسالها من صفحة إتمام الطلب."
          }
          actionLabel={hasFilters ? "مسح الفلاتر" : undefined}
          onAction={hasFilters ? handleClearFilters : undefined}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-right text-sm">
              <thead className="border-b border-brand-border bg-brand-muted-bg/60 text-xs font-bold text-brand-purple">
                <tr>
                  <th className="px-4 py-3.5">رقم الطلب</th>
                  <th className="px-4 py-3.5">العميل</th>
                  <th className="px-4 py-3.5">الهاتف</th>
                  <th className="px-4 py-3.5">التاريخ</th>
                  <th className="px-4 py-3.5">الأصناف</th>
                  <th className="px-4 py-3.5">الإجمالي</th>
                  <th className="px-4 py-3.5">الحالة</th>
                  <th className="px-4 py-3.5">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {orders.map((order) => {
                  const isUpdating = updatingOrderId === order.id;
                  const whatsappUrl = buildAdminOrderWhatsAppUrl({
                    customerPhone: order.customer_phone,
                    customerName: order.customer_name,
                    orderNumber: order.order_number,
                    statusLabel: getOrderStatusLabel(order.status),
                  });

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-brand-bg/70"
                    >
                      <td
                        dir="ltr"
                        className="px-4 py-3 text-right font-bold text-brand-purple"
                      >
                        {order.order_number}
                      </td>
                      <td className="px-4 py-3 font-semibold text-brand-text">
                        {order.customer_name}
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 py-3 text-right text-brand-text-secondary"
                      >
                        {order.customer_phone}
                      </td>
                      <td className="px-4 py-3 text-xs text-brand-text-secondary">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="px-4 py-3 font-bold text-brand-text">
                        {order.itemCount}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-extrabold text-brand-orange">
                          {formatPrice(Number(order.total))}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`تغيير حالة الطلب ${order.order_number}`}
                          value={order.status}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          className="h-9 rounded-lg border border-brand-border bg-white px-2.5 text-xs font-bold text-brand-text focus:border-brand-purple focus:outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {getOrderStatusLabel(st)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDetails(order.id)}
                            className="gap-1"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            <span>التفاصيل</span>
                          </Button>
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`واتساب ${order.customer_name}`}
                            className="inline-flex size-9 items-center justify-center rounded-lg bg-[#25D366]/10 text-[#1A9E4B] transition-colors hover:bg-[#25D366]/20"
                          >
                            <MessageCircle
                              className="size-4"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-brand-border px-4 py-3 text-sm">
              <span className="text-brand-text-secondary">
                صفحة {currentPage} من {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => applyFilters({ page: currentPage - 1 })}
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                  <span>السابق</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => applyFilters({ page: currentPage + 1 })}
                >
                  <span>التالي</span>
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {detailsOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تفاصيل الطلب"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="text-xl font-extrabold text-brand-purple">
                تفاصيل الطلب
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setDetailsOpen(false)}
                aria-label="إغلاق"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>

            {loadingDetails || !selectedOrderDetails ? (
              <div className="flex items-center justify-center py-12">
                <Loader2
                  className="size-7 animate-spin text-brand-purple"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <div className="space-y-6 text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-brand-border bg-brand-bg/60 p-4 space-y-1.5">
                    <h3 className="font-bold text-brand-purple">بيانات العميل</h3>
                    <p>
                      <span className="text-brand-text-secondary">الاسم: </span>
                      <span className="font-semibold">
                        {selectedOrderDetails.order.customer_name}
                      </span>
                    </p>
                    <p>
                      <span className="text-brand-text-secondary">الهاتف: </span>
                      <span dir="ltr" className="font-semibold">
                        {selectedOrderDetails.order.customer_phone}
                      </span>
                    </p>
                    <p>
                      <span className="text-brand-text-secondary">العنوان: </span>
                      <span>{selectedOrderDetails.order.customer_address}</span>
                    </p>
                    <p>
                      <span className="text-brand-text-secondary">ملاحظات: </span>
                      <span>
                        {selectedOrderDetails.order.customer_notes || "لا توجد"}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-brand-border bg-brand-bg/60 p-4 space-y-1.5">
                    <h3 className="font-bold text-brand-purple">معلومات الطلب</h3>
                    <p>
                      <span className="text-brand-text-secondary">
                        رقم الطلب:{" "}
                      </span>
                      <span dir="ltr" className="font-bold text-brand-purple">
                        {selectedOrderDetails.order.order_number}
                      </span>
                    </p>
                    <p>
                      <span className="text-brand-text-secondary">
                        تاريخ الإنشاء:{" "}
                      </span>
                      <span>
                        {formatDateTime(selectedOrderDetails.order.created_at)}
                      </span>
                    </p>
                    <p>
                      <span className="text-brand-text-secondary">
                        آخر تحديث:{" "}
                      </span>
                      <span>
                        {formatDateTime(selectedOrderDetails.order.updated_at)}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-brand-text-secondary">الحالة:</span>
                      <Badge
                        variant={getOrderStatusBadgeVariant(
                          selectedOrderDetails.order.status
                        )}
                      >
                        {getOrderStatusLabel(selectedOrderDetails.order.status)}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-bold text-brand-purple">
                    المنتجات المطلوبة
                  </h3>
                  <div className="overflow-hidden rounded-2xl border border-brand-border">
                    <table className="w-full text-right text-sm">
                      <thead className="border-b border-brand-border bg-brand-muted-bg/60 text-xs font-bold text-brand-purple">
                        <tr>
                          <th className="px-3.5 py-2.5">المنتج</th>
                          <th className="px-3.5 py-2.5">سعر الوحدة</th>
                          <th className="px-3.5 py-2.5">الكمية</th>
                          <th className="px-3.5 py-2.5">الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-brand-border">
                        {selectedOrderDetails.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3.5 py-2.5 font-semibold">
                              {item.product_name}
                            </td>
                            <td className="px-3.5 py-2.5">
                              {formatPrice(Number(item.unit_price))}
                            </td>
                            <td className="px-3.5 py-2.5 font-bold">
                              {item.quantity}
                            </td>
                            <td className="px-3.5 py-2.5 font-bold text-brand-orange">
                              {formatPrice(Number(item.line_total))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-border bg-brand-bg/60 p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-brand-text-secondary">
                      المجموع الفرعي
                    </span>
                    <span className="font-bold">
                      {formatPrice(Number(selectedOrderDetails.order.subtotal))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-text-secondary">
                      رسوم التوصيل
                    </span>
                    <span className="font-bold">
                      {formatPrice(
                        Number(selectedOrderDetails.order.delivery_fee)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-brand-border pt-2 text-base">
                    <span className="font-bold text-brand-purple">
                      إجمالي الطلب
                    </span>
                    <span className="font-extrabold text-brand-orange">
                      {formatPrice(Number(selectedOrderDetails.order.total))}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-4">
                  <a
                    href={buildAdminOrderWhatsAppUrl({
                      customerPhone: selectedOrderDetails.order.customer_phone,
                      customerName: selectedOrderDetails.order.customer_name,
                      orderNumber: selectedOrderDetails.order.order_number,
                      statusLabel: getOrderStatusLabel(
                        selectedOrderDetails.order.status
                      ),
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white hover:opacity-95"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>تواصل مع العميل عبر واتساب</span>
                  </a>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDetailsOpen(false)}
                  >
                    إغلاق
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
