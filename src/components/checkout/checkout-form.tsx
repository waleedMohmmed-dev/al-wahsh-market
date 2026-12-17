"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { generateWhatsAppOrderUrl } from "@/lib/whatsapp";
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
  const [handoffStarted, setHandoffStarted] = useState(false);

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

  const onSubmit = (values: CheckoutFormValues) => {
    if (items.length === 0) {
      toast.error("سلة التسوق فارغة، أضف منتجات أولاً");
      return;
    }

    const url = generateWhatsAppOrderUrl(items, values);
    setHandoffStarted(true);
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("تم تجهيز رسالة الطلب، يمكنك إرسالها الآن عبر واتساب");
  };

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:p-8">
      <h2 className="mb-2 text-xl font-extrabold text-brand-purple">
        بيانات التوصيل
      </h2>
      <p className="mb-6 text-sm text-brand-text-secondary">
        أدخل بياناتك ليتم تجهيز رسالة طلبك وإرسالها مباشرة إلى أسواق الوحش عبر
        واتساب.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="fullName">الاسم بالكامل *</Label>
          <Input
            id="fullName"
            placeholder="مثال: أحمد محمد"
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
            {...register("notes")}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full gap-2 bg-[#25D366] text-base font-bold text-white hover:bg-[#1FB858]"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          <span>إرسال الطلب عبر واتساب</span>
        </Button>

        {handoffStarted ? (
          <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-purple-soft/50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-brand-text">
              بعد إرسال رسالتك على واتساب، يمكنك تفريغ السلة لطلب جديد.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                clearCart();
                toast.info("تم تفريغ السلة");
              }}
              className="shrink-0 gap-1.5"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>تفريغ السلة</span>
            </Button>
          </div>
        ) : null}
      </form>
    </div>
  );
}
