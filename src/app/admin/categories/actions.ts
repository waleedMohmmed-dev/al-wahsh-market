"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/app/admin/products/actions";
import { assertAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { deleteStorageImageIfUnused } from "@/lib/supabase/storage-cleanup";

const categorySchema = z.object({
  name: z.string().trim().min(2, "اسم القسم يجب أن لا يقل عن حرفين"),
  slug: z
    .string()
    .trim()
    .min(2, "المعرف (Slug) مطلوب")
    .regex(/^[\p{L}\p{N}-]+$/u, "المعرف يجب أن يحتوي على حروف أو أرقام أو (-) فقط"),
  description: z.string().trim().default(""),
  imageUrl: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().default(0),
});

export type CategoryMutationInput = z.infer<typeof categorySchema>;

function revalidateCategoryPaths() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
}

export async function createCategoryAction(
  input: CategoryMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات القسم غير صالحة",
      };
    }

    const v = parsed.data;
    const supabase = await createClient();

    const { data: existingSlug } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", v.slug)
      .maybeSingle();

    if (existingSlug) {
      return {
        success: false,
        error: "هذا المعرف (Slug) مستخدم بالفعل لقسم آخر.",
      };
    }

    const { error } = await supabase.from("categories").insert({
      name: v.name,
      slug: v.slug,
      description: v.description,
      image_url: v.imageUrl || null,
      is_active: v.isActive,
      display_order: v.displayOrder,
    });

    if (error) {
      if (error.code === "23505") {
        return { success: false, error: "المعرف (Slug) مستخدم بالفعل." };
      }
      return { success: false, error: "تعذر إضافة القسم." };
    }

    revalidateCategoryPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function updateCategoryAction(
  categoryId: string,
  input: CategoryMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات القسم غير صالحة",
      };
    }

    const v = parsed.data;
    const supabase = await createClient();

    const { data: currentCat, error: fetchError } = await supabase
      .from("categories")
      .select("id, image_url")
      .eq("id", categoryId)
      .maybeSingle();

    if (fetchError || !currentCat) {
      return { success: false, error: "القسم غير موجود." };
    }

    const { data: existingSlug } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", v.slug)
      .neq("id", categoryId)
      .maybeSingle();

    if (existingSlug) {
      return {
        success: false,
        error: "هذا المعرف (Slug) مستخدم بالفعل لقسم آخر.",
      };
    }

    const newImageUrl = v.imageUrl || null;

    const { error } = await supabase
      .from("categories")
      .update({
        name: v.name,
        slug: v.slug,
        description: v.description,
        image_url: newImageUrl,
        is_active: v.isActive,
        display_order: v.displayOrder,
      })
      .eq("id", categoryId);

    if (error) {
      if (error.code === "23505") {
        return { success: false, error: "المعرف (Slug) مستخدم بالفعل." };
      }
      return { success: false, error: "تعذر تحديث القسم." };
    }

    if (currentCat.image_url && currentCat.image_url !== newImageUrl) {
      await deleteStorageImageIfUnused(currentCat.image_url);
    }

    revalidateCategoryPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const supabase = await createClient();

    const { data: existing, error: fetchError } = await supabase
      .from("categories")
      .select("id, image_url")
      .eq("id", categoryId)
      .maybeSingle();

    if (fetchError || !existing) {
      return { success: false, error: "القسم غير موجود." };
    }

    const { count: linkedProductsCount } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if ((linkedProductsCount ?? 0) > 0) {
      return {
        success: false,
        error: `لا يمكن حذف هذا القسم لأنه يحتوي على ${linkedProductsCount} منتج مرتبط به. انقل المنتجات لقسم آخر أولاً.`,
      };
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);

    if (error) {
      if (error.code === "23503") {
        return {
          success: false,
          error: "لا يمكن حذف هذا القسم لوجود منتجات مرتبطة به.",
        };
      }
      return { success: false, error: "تعذر حذف القسم." };
    }

    if (existing.image_url) {
      await deleteStorageImageIfUnused(existing.image_url);
    }

    revalidateCategoryPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}
