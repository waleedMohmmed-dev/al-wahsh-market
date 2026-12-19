import { BUSINESS_INFO } from "@/data/business";
import type { CheckoutFormValues } from "@/types/cart";

export function toInternationalEgyptianNumber(localNumber: string): string {
  const digits = localNumber.replace(/\D/g, "");
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return `2${digits}`;
  return `20${digits}`;
}

export interface CheckoutItemForWhatsApp {
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export function buildCheckoutWhatsAppMessage(params: {
  items: CheckoutItemForWhatsApp[];
  customer: CheckoutFormValues;
  subtotal: number;
  total: number;
}): string {
  const productLines = params.items.map(
    (item) =>
      `• ${item.product_name} × ${item.quantity} (سعر الوحدة: ${item.unit_price} جنيه — الإجمالي: ${item.line_total} جنيه)`
  );

  const lines = [
    `مرحباً ${BUSINESS_INFO.brandArabic}،`,
    "أرغب في طلب المنتجات التالية:",
    ...productLines,
    "",
    "بيانات العميل:",
    `الاسم: ${params.customer.fullName.trim()}`,
    `رقم الهاتف: ${params.customer.phone.trim()}`,
    `العنوان: ${params.customer.address.trim()}`,
  ];

  if (params.customer.notes && params.customer.notes.trim().length > 0) {
    lines.push(`ملاحظات إضافية: ${params.customer.notes.trim()}`);
  }

  lines.push(
    "",
    `المجموع الفرعي: ${params.subtotal} جنيه`,
    `إجمالي الطلب: ${params.total} جنيه`,
    "شكراً لكم."
  );

  return lines.join("\n");
}

export function generateCheckoutWhatsAppUrl(params: {
  items: CheckoutItemForWhatsApp[];
  customer: CheckoutFormValues;
  subtotal: number;
  total: number;
}): string {
  const phone = toInternationalEgyptianNumber(BUSINESS_INFO.whatsappLocal);
  const message = buildCheckoutWhatsAppMessage(params);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateDirectWhatsAppUrl(prefilledText?: string): string {
  const phone = toInternationalEgyptianNumber(BUSINESS_INFO.whatsappLocal);
  if (!prefilledText) {
    return `https://wa.me/${phone}`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(prefilledText)}`;
}
