"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const checkoutOrderSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "يرجى إدخال الاسم بالكامل (٣ أحرف على الأقل)"),
  phone: z
    .string()
    .trim()
    .regex(
      /^01[0125][0-9]{8}$/,
      "يرجى إدخال رقم هاتف مصري صحيح مكون من ١١ رقم يبدأ بـ 01"
    ),
  address: z
    .string()
    .trim()
    .min(8, "يرجى إدخال العنوان بالتفصيل لتسهيل التوصيل"),
  notes: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1, "معرف المنتج غير صالح"),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "سلة التسوق فارغة، أضف منتجات أولاً"),
});

export interface CreatedOrderItemSummary {
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface CreateOrderResult {
  success: boolean;
  error?: string;
  orderNumber?: string;
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
  items?: CreatedOrderItemSummary[];
}

export async function createOrderAction(
  input: z.infer<typeof checkoutOrderSchema>
): Promise<CreateOrderResult> {
  try {
    const parsed = checkoutOrderSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.issues[0]?.message ?? "يرجى التحقق من بيانات الطلب.",
      };
    }

    const v = parsed.data;
    const supabase = await createClient();

    const { data, error } = await supabase.rpc("create_order", {
      p_customer_name: v.fullName,
      p_customer_phone: v.phone,
      p_customer_address: v.address,
      p_customer_notes: v.notes ?? "",
      p_items: v.items,
    });

    if (error || !data) {
      return {
        success: false,
        error:
          error?.message ||
          "تعذر تسجيل الطلب حالياً. يرجى المحاولة مرة أخرى.",
      };
    }

    const payload = data as unknown as {
      order_number: string;
      subtotal: number;
      delivery_fee: number;
      total: number;
      items: CreatedOrderItemSummary[];
    };

    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return {
      success: true,
      orderNumber: payload.order_number,
      subtotal: Number(payload.subtotal),
      deliveryFee: Number(payload.delivery_fee),
      total: Number(payload.total),
      items: payload.items,
    };
  } catch {
    return {
      success: false,
      error: "حدث خطأ غير متوقع أثناء تسجيل الطلب.",
    };
  }
}
