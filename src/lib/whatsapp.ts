import { BUSINESS_INFO } from "@/data/business";
import { calculateCartSubtotal, calculateItemTotal } from "@/lib/cart";
import type { CartItem, CheckoutFormValues } from "@/types/cart";

export function toInternationalEgyptianNumber(localNumber: string): string {
  const digits = localNumber.replace(/\D/g, "");
  if (digits.startsWith("20")) return digits;
  if (digits.startsWith("0")) return `2${digits}`;
  return `20${digits}`;
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  customer: CheckoutFormValues
): string {
  const subtotal = calculateCartSubtotal(items);
  const finalTotal = subtotal;

  const productLines = items.map((item) => {
    const lineTotal = calculateItemTotal(item);
    return `• ${item.product.name} × ${item.quantity} (سعر الوحدة: ${item.product.price} جنيه — الإجمالي: ${lineTotal} جنيه)`;
  });

  const lines = [
    `مرحباً ${BUSINESS_INFO.brandArabic}،`,
    "أرغب في طلب المنتجات التالية:",
    ...productLines,
    "",
    "بيانات العميل:",
    `الاسم: ${customer.fullName.trim()}`,
    `رقم الهاتف: ${customer.phone.trim()}`,
    `العنوان: ${customer.address.trim()}`,
  ];

  if (customer.notes && customer.notes.trim().length > 0) {
    lines.push(`ملاحظات إضافية: ${customer.notes.trim()}`);
  }

  lines.push(
    "",
    `المجموع الفرعي: ${subtotal} جنيه`,
    `إجمالي الطلب: ${finalTotal} جنيه`,
    "شكراً لكم."
  );

  return lines.join("\n");
}

export function generateWhatsAppOrderUrl(
  items: CartItem[],
  customer: CheckoutFormValues
): string {
  const phone = toInternationalEgyptianNumber(BUSINESS_INFO.whatsappLocal);
  const message = buildWhatsAppOrderMessage(items, customer);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function generateDirectWhatsAppUrl(prefilledText?: string): string {
  const phone = toInternationalEgyptianNumber(BUSINESS_INFO.whatsappLocal);
  if (!prefilledText) {
    return `https://wa.me/${phone}`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(prefilledText)}`;
}
