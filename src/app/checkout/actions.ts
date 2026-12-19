"use server";

import { z } from "zod";
import { getCatalogProductsBySlugs } from "@/lib/catalog";
import type { Product } from "@/types/product";

const checkoutSchema = z.object({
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

const cartProductSlugsSchema = z
  .array(z.string().trim().min(1).max(120))
  .max(99);

export interface PreparedCheckoutItemSummary {
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface PrepareCheckoutResult {
  success: boolean;
  error?: string;
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
  items?: PreparedCheckoutItemSummary[];
}

export async function getCartProductsAction(slugs: string[]): Promise<Product[]> {
  const parsed = cartProductSlugsSchema.safeParse(slugs);
  if (!parsed.success) {
    throw new Error("تعذر تحميل بيانات المنتجات المحفوظة في السلة.");
  }

  return getCatalogProductsBySlugs([...new Set(parsed.data)]);
}

export async function prepareCheckoutAction(
  input: z.infer<typeof checkoutSchema>
): Promise<PrepareCheckoutResult> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "يرجى التحقق من بيانات الطلب.",
    };
  }

  const values = parsed.data;
  const slugs = [...new Set(values.items.map((item) => item.slug))];
  const products = await getCatalogProductsBySlugs(slugs);
  const productsBySlug = new Map(
    products.map((product) => [product.id, product])
  );

  if (productsBySlug.size !== slugs.length) {
    return {
      success: false,
      error: "أحد المنتجات لم يعد متاحاً. حدّث السلة وحاول مرة أخرى.",
    };
  }

  const preparedItems: PreparedCheckoutItemSummary[] = [];
  let subtotal = 0;

  for (const item of values.items) {
    const product = productsBySlug.get(item.slug);
    if (!product || !product.isAvailable) {
      return {
        success: false,
        error: "أحد المنتجات لم يعد متاحاً. حدّث السلة وحاول مرة أخرى.",
      };
    }

    const lineTotal = Number((product.price * item.quantity).toFixed(2));
    subtotal = Number((subtotal + lineTotal).toFixed(2));
    preparedItems.push({
      product_name: product.name,
      unit_price: product.price,
      quantity: item.quantity,
      line_total: lineTotal,
    });
  }

  const deliveryFee = 0;
  return {
    success: true,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    items: preparedItems,
  };
}
