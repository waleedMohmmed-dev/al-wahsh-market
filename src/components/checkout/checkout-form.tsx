"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createOrderAction } from "@/app/checkout/actions";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/social-icons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { generateVerifiedOrderWhatsAppUrl } from "@/lib/whatsapp";
import type { CheckoutFormValues } from "@/types/cart";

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
});

export function CheckoutForm() {
  const { items, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    whatsappUrl: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      address: "",
      notes: "",
    },
  });

  const onSubmit = async (values: CheckoutFormValues) => {
    if (isSubmitting) return;
    if (items.length === 0) {
      toast.error("سلة التسوق فارغة، أضف منتجات أولاً");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createOrderAction({
        fullName: values.fullName,
        phone: values.phone,
        address: values.address,
        notes: values.notes,
        items: items.map((item) => ({
          slug: item.product.id,
          quantity: item.quantity,
        })),
      });

      if (
        !result.success ||
        !result.orderNumber ||
        !result.items ||
        result.subtotal === undefined ||
        result.total === undefined
      ) {
        toast.error(result.error ?? "تعذر تسجيل الطلب. يرجى المحاولة مرة أخرى.");
        return;
      }

      const whatsappUrl = generateVerifiedOrderWhatsAppUrl({
        orderNumber: result.orderNumber,
        items: result.items,
        customer: values,
        subtotal: result.subtotal,
        total: result.total,
      });

      setCreatedOrder({
        orderNumber: result.orderNumber,
        whatsappUrl,
      });

      toast.success(`تم تسجيل طلبك رقم ${result.orderNumber} بنجاح`);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:p-8">
      <h2 className="mb-2 text-xl font-extrabold text-brand-purple">
        بيانات التوصيل
      </h2>
      <p className="mb-6 text-sm text-brand-text-secondary">
        أدخل بياناتك ليتم تسجيل طلبك وتجهيز رسالة التأكيد عبر واتساب.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="fullName">الاسم بالكامل *</Label>
          <Input
            id="fullName"
            placeholder="مثال: أحمد محمد"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
          />
          {errors.fullName ? (
            <p className="text-xs font-semibold text-destructive">
              {errors.fullName.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">رقم الهاتف *</Label>
          <Input
            id="phone"
            type="tel"
            dir="ltr"
            placeholder="01012345678"
            className="text-right"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="text-xs font-semibold text-destructive">
              {errors.phone.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">العنوان بالتفصيل *</Label>
          <Textarea
            id="address"
            placeholder="الشارع، رقم العمارة، الدور، الشقة، علامة مميزة"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.address)}
            {...register("address")}
          />
          {errors.address ? (
            <p className="text-xs font-semibold text-destructive">
              {errors.address.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">ملاحظات إضافية (اختياري)</Label>
          <Textarea
            id="notes"
            placeholder="أي ملاحظات تخص الطلب أو التوصيل"
            disabled={isSubmitting}
            {...register("notes")}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full gap-2 bg-[#25D366] text-base font-bold text-white hover:bg-[#1FB858]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              <span>جاري تسجيل الطلب...</span>
            </>
          ) : (
            <>
              <WhatsAppIcon className="size-5" />
              <span>تأكيد الطلب وإرساله عبر واتساب</span>
            </>
          )}
        </Button>

        {createdOrder ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
            <div className="flex items-center gap-2 font-bold text-emerald-800">
              <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
              <span>تم تسجيل طلبك بنجاح! رقم الطلب: {createdOrder.orderNumber}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={createdOrder.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 text-xs font-bold text-white hover:opacity-95"
              >
                <WhatsAppIcon className="size-4" />
                <span>فتح واتساب مرة أخرى</span>
              </a>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  clearCart();
                  toast.info("تم تفريغ السلة");
                }}
                className="gap-1.5 bg-white"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span>تفريغ السلة</span>
              </Button>
            </div>
          </div>
        ) : null}
      </form>
    </div>
  );
}
