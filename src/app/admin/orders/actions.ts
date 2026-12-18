"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/app/admin/products/actions";
import { ORDER_STATUSES } from "@/lib/orders";
import { assertAdminUser } from "@/lib/supabase/admin-auth";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/supabase";

const updateStatusSchema = z.object({
  orderId: z.string().uuid("معرف الطلب غير صالح"),
  status: z.enum(ORDER_STATUSES, {
    errorMap: () => ({ message: "حالة الطلب غير صالحة" }),
  }),
});

export async function updateOrderStatusAction(
  orderId: string,
  status: string
): Promise<ActionResult> {
  try {
    await assertAdminUser();
    const parsed = updateStatusSchema.safeParse({ orderId, status });
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message ?? "بيانات الحالة غير صالحة",
      };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("orders")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.orderId);

    if (error) {
      return { success: false, error: "تعذر تحديث حالة الطلب." };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "غير مصرح لك بتنفيذ هذا الإجراء.",
    };
  }
}

export interface OrderWithItems {
  order: Tables<"orders">;
  items: Tables<"order_items">[];
}

export async function getOrderDetailsAction(orderId: string): Promise<{
  success: boolean;
  error?: string;
  data?: OrderWithItems;
}> {
  try {
    await assertAdminUser();
    if (!z.string().uuid().safeParse(orderId).success) {
      return { success: false, error: "معرف الطلب غير صالح." };
    }

    const supabase = await createClient();
    const [{ data: order, error: orderError }, { data: items, error: itemsError }] =
      await Promise.all([
        supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
        supabase
          .from("order_items")
          .select("*")
          .eq("order_id", orderId)
          .order("created_at", { ascending: true }),
      ]);

    if (orderError || itemsError || !order) {
      return { success: false, error: "تعذر تحميل تفاصيل الطلب." };
    }

    return {
      success: true,
      data: {
        order,
        items: items ?? [],
      },
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error ? err.message : "غير مصرح لك بعرض تفاصيل الطلب.",
    };
  }
}
