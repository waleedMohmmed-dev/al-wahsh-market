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
import type { Tables } from "@/types/supabase";

type ProductRow = Tables<"products">;

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialProduct?: ProductRow | null;
}

export function ProductFormDialog({
  open,
  onClose,
  onSuccess,
  initialProduct,
}: ProductFormDialogProps) {
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (name.trim().length < 2) {
      toast.error("يرجى إدخال اسم المنتج (حرفين على الأقل)");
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
        description: description.trim(),
        price: parsedPrice,
        oldPrice: oldPrice === "" ? null : Number(oldPrice),
        unit: unit.trim(),
        imageUrl: imageUrl.trim(),
        galleryImages,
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
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: زيت عباد الشمس ١ لتر"
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
