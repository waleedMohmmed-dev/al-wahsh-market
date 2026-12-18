export const PRODUCTS_STORAGE_BUCKET = "products";
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
] as const;

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "صيغة الصورة غير مدعومة. الصيغ المدعومة: WebP, JPEG, PNG, AVIF.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).";
  }

  return null;
}

export function buildStorageImagePath(
  folder: "products" | "categories",
  fileName: string
): string {
  const extMatch = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : "webp";
  const uniqueId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10);
  return `${folder}/${Date.now()}-${uniqueId}.${ext}`;
}

export function extractStoragePathFromPublicUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${PRODUCTS_STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

export function slugifyArabicOrEnglish(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || `item-${Date.now()}`;
}
