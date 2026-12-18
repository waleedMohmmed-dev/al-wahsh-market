"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/app/admin/products/actions";
import { assertAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";

const offerSchema = z
  .object({
    productId: z.string().uuid("يرجى اختيار منتج صحيح"),
    title: z.string().trim().min(2, "عنوان العرض يجب أن لا يقل عن حرفين"),
    description: z.string().trim().default(""),
    discountType: z.enum(["percentage", "fixed"], {
      errorMap: () => ({ message: "نوع الخصم يجب أن يكون نسبة مئوية أو مبلغ ثابت" }),
    }),
    discountValue: z.coerce
      .number({ invalid_type_error: "قيمة الخصم غير صالحة" })
      .positive("قيمة الخصم يجب أن تكون أكبر من 0"),
    startsAt: z.string().trim().min(1, "تاريخ بداية العرض مطلوب"),
    endsAt: z.string().trim().optional().nullable(),
    isActive: z.boolean().default(true),
  })
  .superRefine((val, ctx) => {
    if (val.discountType === "percentage" && val.discountValue > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "نسبة الخصم لا يمكن أن تتجاوز 100٪",
        path: ["discountValue"],
      });
    }

    const startMs = new Date(val.startsAt).getTime();
    if (Number.isNaN(startMs)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "تاريخ بداية العرض غير صالح",
        path: ["startsAt"],
      });
      return;
    }

    if (val.endsAt && val.endsAt.trim().length > 0) {
      const endMs = new Date(val.endsAt).getTime();
      if (Number.isNaN(endMs)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "تاريخ نهاية العرض غير صالح",
          path: ["endsAt"],
        });
      } else if (endMs <= startMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "تاريخ نهاية العرض يجب أن يكون بعد تاريخ البداية",
          path: ["endsAt"],
        });
      }
    }
  });

export type OfferMutationInput = z.infer<typeof offerSchema>;

function revalidateOfferPaths() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/offers");
}

export async function createOfferAction(
  input: OfferMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = offerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات العرض غير صالحة",
      };
    }

    const v = parsed.data;
    const supabase = await createClient();

    const { data: product } = await supabase
      .from("products")
      .select("id, price")
      .eq("id", v.productId)
      .maybeSingle();

    if (!product) {
      return { success: false, error: "المنتج المرتبط غير موجود." };
    }

    if (v.discountType === "fixed" && v.discountValue >= Number(product.price)) {
      return {
        success: false,
        error: "قيمة الخصم الثابت يجب أن تكون أقل من سعر المنتج.",
      };
    }

    const { error } = await supabase.from("offers").insert({
      product_id: v.productId,
      title: v.title,
      description: v.description,
      discount_type: v.discountType,
      discount_value: v.discountValue,
      starts_at: new Date(v.startsAt).toISOString(),
      ends_at:
        v.endsAt && v.endsAt.trim().length > 0
          ? new Date(v.endsAt).toISOString()
          : null,
      is_active: v.isActive,
    });

    if (error) {
      return { success: false, error: "تعذر إنشاء العرض." };
    }

    revalidateOfferPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function updateOfferAction(
  offerId: string,
  input: OfferMutationInput
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = offerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات العرض غير صالحة",
      };
    }

    const v = parsed.data;
    const supabase = await createClient();

    const { data: product } = await supabase
      .from("products")
      .select("id, price")
      .eq("id", v.productId)
      .maybeSingle();

    if (!product) {
      return { success: false, error: "المنتج المرتبط غير موجود." };
    }

    if (v.discountType === "fixed" && v.discountValue >= Number(product.price)) {
      return {
        success: false,
        error: "قيمة الخصم الثابت يجب أن تكون أقل من سعر المنتج.",
      };
    }

    const { error } = await supabase
      .from("offers")
      .update({
        product_id: v.productId,
        title: v.title,
        description: v.description,
        discount_type: v.discountType,
        discount_value: v.discountValue,
        starts_at: new Date(v.startsAt).toISOString(),
        ends_at:
          v.endsAt && v.endsAt.trim().length > 0
            ? new Date(v.endsAt).toISOString()
            : null,
        is_active: v.isActive,
      })
      .eq("id", offerId);

    if (error) {
      return { success: false, error: "تعذر تحديث العرض." };
    }

    revalidateOfferPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function toggleOfferActiveAction(
  offerId: string,
  nextActive: boolean
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const supabase = await createClient();

    const { error } = await supabase
      .from("offers")
      .update({ is_active: nextActive })
      .eq("id", offerId);

    if (error) {
      return { success: false, error: "تعذر تحديث حالة العرض." };
    }

    revalidateOfferPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export async function deleteOfferAction(offerId: string): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const supabase = await createClient();

    const { error } = await supabase.from("offers").delete().eq("id", offerId);

    if (error) {
      return { success: false, error: "تعذر حذف العرض." };
    }

    revalidateOfferPaths();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}
