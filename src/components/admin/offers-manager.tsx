"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Edit,
  Loader2,
  Plus,
  Power,
  Save,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createOfferAction,
  deleteOfferAction,
  toggleOfferActiveAction,
  updateOfferAction,
} from "@/app/admin/offers/actions";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/utils";
import type { Tables } from "@/types/supabase";

type OfferRow = Tables<"offers">;
type ProductOption = Pick<Tables<"products">, "id" | "name" | "price">;

interface OffersManagerProps {
  offers: OfferRow[];
  products: ProductOption[];
}

type OfferFilterStatus = "all" | "active" | "scheduled" | "expired" | "inactive";

function getOfferStatus(offer: OfferRow): Exclude<OfferFilterStatus, "all"> {
  if (!offer.is_active) return "inactive";
  const now = Date.now();
  const starts = new Date(offer.starts_at).getTime();
  const ends = offer.ends_at ? new Date(offer.ends_at).getTime() : null;
  if (starts > now) return "scheduled";
  if (ends !== null && ends <= now) return "expired";
  return "active";
}

function toLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function formatArabicDate(iso: string | null): string {
  if (!iso) return "مفتوح";
  return new Date(iso).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function OffersManager({ offers, products }: OffersManagerProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<OfferFilterStatus>("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<OfferRow | null>(null);
  const [deletingOffer, setDeletingOffer] = useState<OfferRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isActive, setIsActive] = useState(true);

  const productMap = useMemo(() => {
    const map = new Map<string, ProductOption>();
    for (const p of products) {
      map.set(p.id, p);
    }
    return map;
  }, [products]);

  const filteredOffers = useMemo(() => {
    if (statusFilter === "all") return offers;
    return offers.filter((o) => getOfferStatus(o) === statusFilter);
  }, [offers, statusFilter]);

  const openCreate = () => {
    setEditingOffer(null);
    setProductId(products[0]?.id ?? "");
    setTitle("");
    setDescription("");
    setDiscountType("percentage");
    setDiscountValue("");
    setStartsAt(toLocalDateTimeInput(new Date().toISOString()));
    setEndsAt("");
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (offer: OfferRow) => {
    setEditingOffer(offer);
    setProductId(offer.product_id);
    setTitle(offer.title);
    setDescription(offer.description);
    setDiscountType(
      offer.discount_type === "fixed" ? "fixed" : "percentage"
    );
    setDiscountValue(String(offer.discount_value));
    setStartsAt(toLocalDateTimeInput(offer.starts_at));
    setEndsAt(toLocalDateTimeInput(offer.ends_at));
    setIsActive(offer.is_active);
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!productId) {
      toast.error("يرجى اختيار المنتج المرتبط بالعرض");
      return;
    }
    if (title.trim().length < 2) {
      toast.error("عنوان العرض مطلوب");
      return;
    }
    const val = Number(discountValue);
    if (!Number.isFinite(val) || val <= 0) {
      toast.error("قيمة الخصم يجب أن تكون أكبر من 0");
      return;
    }
    if (discountType === "percentage" && val > 100) {
      toast.error("نسبة الخصم لا يمكن أن تتجاوز 100٪");
      return;
    }
    if (!startsAt) {
      toast.error("تاريخ بداية العرض مطلوب");
      return;
    }
    if (endsAt && new Date(endsAt).getTime() <= new Date(startsAt).getTime()) {
      toast.error("تاريخ نهاية العرض يجب أن يكون بعد تاريخ البداية");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        productId,
        title: title.trim(),
        description: description.trim(),
        discountType,
        discountValue: val,
        startsAt,
        endsAt: endsAt || null,
        isActive,
      };

      const res = editingOffer
        ? await updateOfferAction(editingOffer.id, payload)
        : await createOfferAction(payload);

      if (!res.success) {
        toast.error(res.error ?? "تعذر حفظ العرض");
        return;
      }

      toast.success(
        editingOffer ? "تم تحديث العرض بنجاح" : "تم إنشاء العرض بنجاح"
      );
      setDialogOpen(false);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (offer: OfferRow) => {
    const res = await toggleOfferActiveAction(offer.id, !offer.is_active);
    if (!res.success) {
      toast.error(res.error ?? "تعذر تغيير حالة العرض");
      return;
    }
    toast.success(offer.is_active ? "تم إيقاف العرض" : "تم تفعيل العرض");
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deletingOffer || isDeleting) return;
    setIsDeleting(true);
    try {
      const res = await deleteOfferAction(deletingOffer.id);
      if (!res.success) {
        toast.error(res.error ?? "تعذر حذف العرض");
        return;
      }
      toast.success("تم حذف العرض بنجاح");
      setDeletingOffer(null);
      router.refresh();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-purple sm:text-3xl">
            إدارة العروض
          </h1>
          <p className="mt-1 text-sm text-brand-text-secondary">
            إنشاء وتعديل وتفعيل عروض الخصم المرتبطة بالمنتجات.
          </p>
        </div>

        <Button onClick={openCreate} className="gap-2">
          <Plus className="size-4" aria-hidden="true" />
          <span>إضافة عرض جديد</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-brand-border bg-white p-4 shadow-xs">
        {(
          [
            { key: "all", label: "الكل" },
            { key: "active", label: "نشط حالياً" },
            { key: "scheduled", label: "مجدول" },
            { key: "expired", label: "منتهي" },
            { key: "inactive", label: "معطّل" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.key}
            type="button"
            variant={statusFilter === tab.key ? "secondary" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {filteredOffers.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="لا توجد عروض مطابقة"
          description="أضف عرضاً جديداً أو اختر حالة تصفية أخرى."
          actionLabel="إضافة عرض جديد"
          onAction={openCreate}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-sm">
              <thead className="border-b border-brand-border bg-brand-muted-bg/60 text-xs font-bold text-brand-purple">
                <tr>
                  <th className="px-4 py-3.5">العرض</th>
                  <th className="px-4 py-3.5">المنتج</th>
                  <th className="px-4 py-3.5">الخصم</th>
                  <th className="px-4 py-3.5">الفترة</th>
                  <th className="px-4 py-3.5">الحالة</th>
                  <th className="px-4 py-3.5">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredOffers.map((offer) => {
                  const status = getOfferStatus(offer);
                  const linkedProduct = productMap.get(offer.product_id);
                  return (
                    <tr
                      key={offer.id}
                      className="transition-colors hover:bg-brand-bg/70"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-brand-text">
                          {offer.title}
                        </p>
                        {offer.description ? (
                          <p className="line-clamp-1 max-w-xs text-xs text-brand-text-secondary">
                            {offer.description}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-purple">
                          {linkedProduct?.name ?? "—"}
                        </p>
                        {linkedProduct ? (
                          <p className="text-xs text-brand-text-secondary">
                            السعر: {formatPrice(Number(linkedProduct.price))}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-brand-orange">
                        {offer.discount_type === "percentage"
                          ? `${Number(offer.discount_value)}٪`
                          : formatPrice(Number(offer.discount_value))}
                      </td>
                      <td className="px-4 py-3 text-xs text-brand-text-secondary">
                        <span className="block">
                          من: {formatArabicDate(offer.starts_at)}
                        </span>
                        <span className="block">
                          إلى: {formatArabicDate(offer.ends_at)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {status === "active" ? (
                          <Badge variant="success">نشط</Badge>
                        ) : status === "scheduled" ? (
                          <Badge variant="soft-purple">مجدول</Badge>
                        ) : status === "expired" ? (
                          <Badge variant="soft">منتهي</Badge>
                        ) : (
                          <Badge variant="outline">معطّل</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(offer)}
                            className="gap-1"
                          >
                            <Edit className="size-3.5" aria-hidden="true" />
                            <span>تعديل</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleToggleActive(offer)}
                            title={offer.is_active ? "إيقاف العرض" : "تفعيل العرض"}
                            aria-label={
                              offer.is_active ? "إيقاف العرض" : "تفعيل العرض"
                            }
                            className="text-brand-purple hover:bg-brand-purple-soft"
                          >
                            <Power className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeletingOffer(offer)}
                            aria-label={`حذف ${offer.title}`}
                            className="text-destructive hover:bg-red-50 hover:text-destructive"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dialogOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingOffer ? "تعديل عرض" : "إضافة عرض جديد"}
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
              <h2 className="text-xl font-extrabold text-brand-purple">
                {editingOffer ? "تعديل العرض" : "إضافة عرض جديد"}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setDialogOpen(false)}
                disabled={isSubmitting}
                aria-label="إغلاق"
              >
                <X className="size-5" aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="offer-product">المنتج المرتبط *</Label>
                <select
                  id="offer-product"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  disabled={isSubmitting}
                  className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text focus:border-brand-purple focus:outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatPrice(Number(p.price))})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer-title">عنوان العرض *</Label>
                <Input
                  id="offer-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: خصم نهاية الأسبوع"
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="offer-type">نوع الخصم *</Label>
                  <select
                    id="offer-type"
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(
                        e.target.value as "percentage" | "fixed"
                      )
                    }
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text focus:border-brand-purple focus:outline-none"
                  >
                    <option value="percentage">نسبة مئوية (٪)</option>
                    <option value="fixed">مبلغ ثابت (جنيه)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="offer-value">قيمة الخصم *</Label>
                  <Input
                    id="offer-value"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={discountType === "percentage" ? "100" : undefined}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="offer-start">تاريخ البداية *</Label>
                  <Input
                    id="offer-start"
                    type="datetime-local"
                    dir="ltr"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="offer-end">تاريخ النهاية (اختياري)</Label>
                  <Input
                    id="offer-end"
                    type="datetime-local"
                    dir="ltr"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer-desc">الوصف</Label>
                <Textarea
                  id="offer-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-brand-orange"
                />
                <span>عرض نشط</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-brand-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  إلغاء
                </Button>
                <Button type="submit" disabled={isSubmitting} className="gap-2">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden="true" />
                      <span>{editingOffer ? "حفظ التعديلات" : "إنشاء العرض"}</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deletingOffer ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تأكيد حذف العرض"
        >
          <div className="w-full max-w-md rounded-3xl border border-brand-border bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-brand-purple">
              تأكيد حذف العرض
            </h3>
            <p className="mt-2 text-sm text-brand-text-secondary">
              هل أنت متأكد من حذف العرض{" "}
              <span className="font-bold text-brand-text">
                &quot;{deletingOffer.title}&quot;
              </span>
              ؟
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setDeletingOffer(null)}
              >
                إلغاء
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>جاري الحذف...</span>
                  </>
                ) : (
                  <span>نعم، حذف العرض</span>
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
