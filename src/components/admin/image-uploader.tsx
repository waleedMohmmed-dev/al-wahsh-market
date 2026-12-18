"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildStorageImagePath,
  PRODUCTS_STORAGE_BUCKET,
  validateImageFile,
} from "@/lib/storage-utils";
import { createClient } from "@/lib/supabase/client";

interface SingleImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: "products" | "categories";
  required?: boolean;
  disabled?: boolean;
}

export function SingleImageUploader({
  label,
  value,
  onChange,
  folder,
  required = false,
  disabled = false,
}: SingleImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      toast.error(validationError);
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const path = buildStorageImagePath(folder, file.name);
      const { error } = await supabase.storage
        .from(PRODUCTS_STORAGE_BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        toast.error("تعذر رفع الصورة. تأكد من صلاحيات المسؤول وحاول مرة أخرى.");
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(PRODUCTS_STORAGE_BUCKET).getPublicUrl(path);

      onChange(publicUrl);
      toast.success("تم رفع الصورة بنجاح");
    } catch {
      toast.error("حدث خطأ غير متوقع أثناء رفع الصورة");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-brand-text">
          {label} {required ? <span className="text-destructive">*</span> : null}
        </span>
        <span className="text-xs text-brand-text-secondary">
          WebP, JPG, PNG, AVIF (حد أقصى 5MB)
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-bg/60 p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-border bg-white">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="معاينة الصورة"
              className="size-full object-contain p-1"
            />
          ) : (
            <ImagePlus
              className="size-8 text-brand-text-secondary/50"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <Input
            type="url"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://..."
            disabled={disabled || isUploading}
            className="text-right text-xs"
          />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/webp,image/jpeg,image/png,image/avif"
              onChange={handleFileChange}
              disabled={disabled || isUploading}
              className="hidden"
            />
            <Button
              type="button"
              variant="soft-purple"
              size="sm"
              disabled={disabled || isUploading}
              onClick={() => inputRef.current?.click()}
              className="gap-1.5"
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>جاري الرفع...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="size-4" aria-hidden="true" />
                  <span>{value ? "استبدال الصورة" : "رفع صورة"}</span>
                </>
              )}
            </Button>

            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || isUploading}
                onClick={() => onChange("")}
                className="gap-1 text-destructive hover:bg-red-50 hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span>إزالة</span>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

interface GalleryImagesUploaderProps {
  values: string[];
  onChange: (urls: string[]) => void;
  disabled?: boolean;
}

export function GalleryImagesUploader({
  values,
  onChange,
  disabled = false,
}: GalleryImagesUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        toast.error(`${file.name}: ${err}`);
        e.target.value = "";
        return;
      }
    }

    setIsUploading(true);
    try {
      const supabase = createClient();
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const path = buildStorageImagePath("products", file.name);
        const { error } = await supabase.storage
          .from(PRODUCTS_STORAGE_BUCKET)
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) {
          toast.error(`تعذر رفع ${file.name}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from(PRODUCTS_STORAGE_BUCKET).getPublicUrl(path);
        uploadedUrls.push(publicUrl);
      }

      if (uploadedUrls.length > 0) {
        onChange([...values, ...uploadedUrls]);
        toast.success(`تم رفع ${uploadedUrls.length} صورة بنجاح`);
      }
    } catch {
      toast.error("حدث خطأ أثناء رفع صور المعرض");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-brand-text">
          صور إضافية للمنتج (المعرض)
        </span>
        <div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/webp,image/jpeg,image/png,image/avif"
            onChange={handleFilesChange}
            disabled={disabled || isUploading}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
            className="gap-1.5"
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>جاري رفع الصور...</span>
              </>
            ) : (
              <>
                <UploadCloud className="size-4" aria-hidden="true" />
                <span>إضافة صور للمعرض</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {values.length > 0 ? (
        <div className="grid grid-cols-3 gap-3 rounded-2xl border border-brand-border bg-brand-bg/60 p-3 sm:grid-cols-5">
          {values.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-brand-border bg-white p-1"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`صورة معرض ${idx + 1}`}
                className="size-full object-contain"
              />
              <button
                type="button"
                disabled={disabled || isUploading}
                onClick={() => onChange(values.filter((_, i) => i !== idx))}
                aria-label="إزالة الصورة"
                className="absolute top-1 left-1 flex size-6 items-center justify-center rounded-lg bg-white/90 text-destructive shadow-xs transition-colors hover:bg-red-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-brand-border px-4 py-3 text-xs text-brand-text-secondary">
          لا توجد صور إضافية. يمكنك رفع عدة صور معاً إذا لزم الأمر.
        </p>
      )}
    </div>
  );
}
