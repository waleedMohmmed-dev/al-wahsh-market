import { createClient } from "@/lib/supabase/server";
import { extractStoragePathFromPublicUrl, PRODUCTS_STORAGE_BUCKET } from "@/lib/storage-utils";

/**
 * Deletes an image from the `products` Supabase Storage bucket ONLY if:
 * 1. It belongs to our Supabase Storage `products` bucket.
 * 2. No other product or category references it.
 */
export async function deleteStorageImageIfUnused(
  imageUrl: string | null | undefined
): Promise<void> {
  const storagePath = extractStoragePathFromPublicUrl(imageUrl);
  if (!storagePath || !imageUrl) return;

  try {
    const supabase = await createClient();

    const [productReferences, categoryReferences] = await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("image_url", imageUrl),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("image_url", imageUrl),
    ]);

    if (productReferences.error || categoryReferences.error) {
      console.error(
        "Unable to verify storage image references; the image was not deleted.",
        productReferences.error ?? categoryReferences.error
      );
      return;
    }

    const totalRefs =
      (productReferences.count ?? 0) + (categoryReferences.count ?? 0);

    if (totalRefs === 0) {
      const { error } = await supabase.storage
        .from(PRODUCTS_STORAGE_BUCKET)
        .remove([storagePath]);
      if (error) {
        console.error("Unable to remove unused storage image.", error);
      }
    }
  } catch (error) {
    console.error("Unable to clean up unused storage image.", error);
  }
}
