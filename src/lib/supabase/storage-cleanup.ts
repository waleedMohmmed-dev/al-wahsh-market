import { createClient } from "@/lib/supabase/server";
import { extractStoragePathFromPublicUrl, PRODUCTS_STORAGE_BUCKET } from "@/lib/storage-utils";

/**
 * Deletes an image from the `products` Supabase Storage bucket ONLY if:
 * 1. It belongs to our Supabase Storage `products` bucket.
 * 2. No other product (`image_url`, `gallery_images`) or category (`image_url`) references it.
 */
export async function deleteStorageImageIfUnused(
  imageUrl: string | null | undefined
): Promise<void> {
  const storagePath = extractStoragePathFromPublicUrl(imageUrl);
  if (!storagePath || !imageUrl) return;

  try {
    const supabase = await createClient();

    const [{ count: prodMainCount }, { count: prodGalleryCount }, { count: catCount }] =
      await Promise.all([
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("image_url", imageUrl),
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .contains("gallery_images", [imageUrl]),
        supabase
          .from("categories")
          .select("id", { count: "exact", head: true })
          .eq("image_url", imageUrl),
      ]);

    const totalRefs =
      (prodMainCount ?? 0) + (prodGalleryCount ?? 0) + (catCount ?? 0);

    if (totalRefs === 0) {
      await supabase.storage
        .from(PRODUCTS_STORAGE_BUCKET)
        .remove([storagePath]);
    }
  } catch {
    // Cleanup failure should not block successful database mutations
  }
}
