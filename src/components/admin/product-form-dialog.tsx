"use client";

import { useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import {
  createProductAction,
  updateProductAction,
} from "@/app/admin/products/actions";
import {
  GalleryImagesUploader,
  SingleImageUploader,
} from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugifyArabicOrEnglish } from "@/lib/storage-utils";
import type { Tables } from "@/types/supabase";

type ProductRow = Tables<"products">;
type CategoryOption = Pick<Tables<"categories">, "id" | "name">;

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: CategoryOption[];
  initialProduct?: ProductRow | null;
}

export function ProductFormDialog({
  open,
  onClose,
  onSuccess,
  categories,
  initialProduct,
}: ProductFormDialogProps) {
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugEditedManually, setSlugEditedManually] = useState(
    Boolean(initialProduct)
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? categories[0]?.id ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [oldPrice, setOldPrice] = useState(
    initialProduct?.old_price !== null && initialProduct?.old_price !== undefined
      ? String(initialProduct.old_price)
      : ""
  );
  const [unit, setUnit] = useState(initialProduct?.unit ?? "");
  const [imageUrl, setImageUrl] = useState(initialProduct?.image_url ?? "");
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initialProduct?.gallery_images ?? []
  );
  const [isAvailable, setIsAvailable] = useState(
    initialProduct?.is_available ?? true
  );
  const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [isBestSeller, setIsBestSeller] = useState(
    initialProduct?.is_best_seller ?? false
  );
  const [isOnSale, setIsOnSale] = useState(initialProduct?.is_on_sale ?? false);
  const [popularity, setPopularity] = useState(
    String(initialProduct?.popularity ?? 0)
  );
  const [displayOrder, setDisplayOrder] = useState(
    String(initialProduct?.display_order ?? 0)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugEditedManually) {
      setSlug(slugifyArabicOrEnglish(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (name.trim().length < 2) {
      toast.error("يرجى إدخال اسم المنتج (حرفين على الأقل)");
      return;
    }
    if (slug.trim().length < 2) {
      toast.error("يرجى إدخال المعرف (Slug) للمنتج");
      return;
    }
    if (!categoryId) {
      toast.error("يرجى اختيار القسم");
      return;
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || price === "") {
      toast.error("يرجى إدخال سعر صحيح أكبر من أو يساوي 0");
      return;
    }
    if (oldPrice !== "") {
      const parsedOld = Number(oldPrice);
      if (!Number.isFinite(parsedOld) || parsedOld < 0) {
        toast.error("السعر السابق يجب أن يكون رقماً صحيحاً أكبر من أو يساوي 0");
        return;
      }
    }
    if (!imageUrl.trim()) {
      toast.error("يرجى رفع الصورة الرئيسية للمنتج أو إدخال رابطها");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        categoryId,
        price: parsedPrice,
        oldPrice: oldPrice === "" ? null : Number(oldPrice),
        unit: unit.trim(),
        imageUrl: imageUrl.trim(),
        galleryImages,
        isAvailable,
        isActive,
        isFeatured,
        isBestSeller,
        isOnSale,
        popularity: Number(popularity) || 0,
        displayOrder: Number(displayOrder) || 0,
      };

      const result = isEditing && initialProduct
        ? await updateProductAction(initialProduct.id, payload)
        : await createProductAction(payload);

      if (!result.success) {
        toast.error(result.error ?? "تعذر حفظ المنتج");
        return;
      }

      toast.success(
        isEditing ? "تم تحديث المنتج بنجاح" : "تم إضافة المنتج بنجاح"
      );
      onSuccess();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "تعديل منتج" : "إضافة منتج جديد"}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-brand-border bg-white p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-brand-border pb-4">
          <h2 className="text-xl font-extrabold text-brand-purple sm:text-2xl">
            {isEditing ? "تعديل المنتج" : "إضافة منتج جديد"}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="إغلاق"
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prod-name">اسم المنتج *</Label>
              <Input
                id="prod-name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="مثال: زيت عباد الشمس ١ لتر"
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-slug">المعرف (Slug) *</Label>
              <Input
                id="prod-slug"
                dir="ltr"
                value={slug}
                onChange={(e) => {
                  setSlugEditedManually(true);
                  setSlug(e.target.value);
                }}
                placeholder="sunflower-oil-1l"
                className="text-right"
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="prod-category">القسم *</Label>
              <select
                id="prod-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={isSubmitting}
                className="h-11 w-full rounded-xl border border-brand-border bg-white px-3 text-sm text-brand-text focus:border-brand-purple focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-price">السعر (جنيه) *</Label>
              <Input
                id="prod-price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-old-price">السعر السابق (اختياري)</Label>
              <Input
                id="prod-old-price"
                type="number"
                step="0.01"
                min="0"
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="prod-unit">العبوة / الوزن</Label>
              <Input
                id="prod-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="مثال: ١ كجم"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-popularity">الشعبية</Label>
              <Input
                id="prod-popularity"
                type="number"
                min="0"
                value={popularity}
                onChange={(e) => setPopularity(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prod-order">ترتيب العرض</Label>
              <Input
                id="prod-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prod-desc">الوصف</Label>
            <Textarea
              id="prod-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر للمنتج..."
              disabled={isSubmitting}
            />
          </div>

          <SingleImageUploader
            label="الصورة الرئيسية للمنتج"
            value={imageUrl}
            onChange={setImageUrl}
            folder="products"
            required
            disabled={isSubmitting}
          />

          <GalleryImagesUploader
            values={galleryImages}
            onChange={setGalleryImages}
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-brand-border bg-brand-bg/60 p-4 sm:grid-cols-5">
            <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="size-4 accent-brand-orange"
              />
              <span>متوفر</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-brand-orange"
              />
              <span>نشط</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="size-4 accent-brand-purple"
              />
              <span>مميز</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="size-4 accent-brand-purple"
              />
              <span>الأكثر طلباً</span>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-brand-text">
              <input
                type="checkbox"
                checked={isOnSale}
                onChange={(e) => setIsOnSale(e.target.checked)}
                className="size-4 accent-brand-orange"
              />
              <span>عليه خصم</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-brand-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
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
                  <span>{isEditing ? "حفظ التعديلات" : "إضافة المنتج"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
