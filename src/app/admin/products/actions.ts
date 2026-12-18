"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { deleteStorageImageIfUnused } from "@/lib/supabase/storage-cleanup";
import { slugifyArabicOrEnglish } from "@/lib/storage-utils";

const productMutationSchema = z.object({
  name: z.string().trim().min(2, "اسم المنتج يجب أن لا يقل عن حرفين"),
  description: z.string().trim().default(""),
  price: z.coerce
    .number({ invalid_type_error: "يرجى إدخال سعر صحيح" })
    .min(0, "السعر يجب أن يكون صفراً أو أكبر"),
  oldPrice: z
    .union([
      z.literal(""),
      z.null(),
      z.coerce.number().min(0, "السعر السابق يجب أن يكون صفراً أو أكبر"),
    ])
    .optional(),
  unit: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1, "الصورة الرئيسية للمنتج مطلوبة"),
  galleryImages: z.array(z.string().trim().min(1)).default([]),
});

export type ProductMutationInput = z.infer<typeof productMutationSchema>;

export interface ActionResult {
  success: boolean;
  error?: string;
}

function revalidateProductPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  input: ProductMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = productMutationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات المنتج غير صالحة",
      };
    }

    const v = parsed.data;
    const slug = slugifyArabicOrEnglish(v.name);
    const oldPrice =
      v.oldPrice === "" || v.oldPrice === undefined || v.oldPrice === null
        ? null
        : Number(v.oldPrice);

    const supabase = await createClient();

    const { data: category, error: categoryError } = await supabase
      .from("categories")
      .select("id")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (categoryError) {
      return { success: false, error: "تعذر تحديد قسم افتراضي للمنتج." };
    }
    if (!category) {
      return {
        success: false,
        error: "لا يوجد قسم نشط لإضافة المنتج إليه.",
      };
    }

    const { data: existingSlug } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existingSlug) {
      return {
        success: false,
        error: "يوجد منتج بالاسم نفسه. غيّر اسم المنتج لإنشاء معرف فريد.",
      };
    }

    const { error } = await supabase.from("products").insert({
      category_id: category.id,
      name: v.name,
      slug,
      description: v.description,
      price: v.price,
      old_price: oldPrice,
      unit: v.unit || null,
      image_url: v.imageUrl,
      gallery_images: v.galleryImages,
      is_available: true,
      is_active: true,
      is_featured: false,
      is_best_seller: false,
      is_on_sale: oldPrice !== null && oldPrice > v.price,
      popularity: 0,
      display_order: 0,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          success: false,
          error: "يوجد منتج بالاسم نفسه. غيّر اسم المنتج لإنشاء معرف فريد.",
        };
      }
      return { success: false, error: "تعذر إضافة المنتج. تحقق من البيانات وحاول مرة أخرى." };
    }

    revalidateProductPaths(slug);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = productMutationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات المنتج غير صالحة",
      };
    }

    const v = parsed.data;
    const oldPrice =
      v.oldPrice === "" || v.oldPrice === undefined || v.oldPrice === null
        ? null
        : Number(v.oldPrice);

    const supabase = await createClient();

    const { data: currentProduct, error: fetchError } = await supabase
      .from("products")
      .select("id, slug, image_url, gallery_images")
      .eq("id", productId)
      .maybeSingle();

    if (fetchError || !currentProduct) {
      return { success: false, error: "المنتج غير موجود." };
    }

    const { error } = await supabase
      .from("products")
      .update({
        name: v.name,
        description: v.description,
        price: v.price,
        old_price: oldPrice,
        unit: v.unit || null,
        image_url: v.imageUrl,
        gallery_images: v.galleryImages,
      })
      .eq("id", productId);

    if (error) {
      return { success: false, error: "تعذر تحديث المنتج." };
    }

    const removedImages = new Set<string>();
    if (currentProduct.image_url !== v.imageUrl) {
      removedImages.add(currentProduct.image_url);
    }
    for (const oldImg of currentProduct.gallery_images ?? []) {
      if (!v.galleryImages.includes(oldImg) && oldImg !== v.imageUrl) {
        removedImages.add(oldImg);
      }
    }
    for (const urlToClean of removedImages) {
      await deleteStorageImageIfUnused(urlToClean);
    }

    revalidateProductPaths(currentProduct.slug);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const supabase = await createClient();

    const { data: existing, error: fetchError } = await supabase
      .from("products")
      .select("id, slug, image_url, gallery_images")
      .eq("id", productId)
      .maybeSingle();

    if (fetchError || !existing) {
      return { success: false, error: "المنتج غير موجود." };
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      return {
        success: false,
        error: "تعذر حذف المنتج. تأكد من عدم وجود قيود تمنع الحذف.",
      };
    }

    await deleteStorageImageIfUnused(existing.image_url);
    for (const img of existing.gallery_images ?? []) {
      await deleteStorageImageIfUnused(img);
    }

    revalidateProductPaths(existing.slug);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}
