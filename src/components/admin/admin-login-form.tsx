"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("يرجى إدخال بريد إلكتروني صحيح"),
  password: z
    .string()
    .min(6, "كلمة المرور يجب أن لا تقل عن ٦ أحرف"),
});

type LoginValues = z.infer<typeof loginSchema>;

interface AdminLoginFormProps {
  initialError?: string;
}

export function AdminLoginForm({ initialError }: AdminLoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(
    initialError === "unauthorized"
      ? "هذا الحساب لا يملك صلاحيات الدخول إلى لوحة الإدارة."
      : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setServerError(null);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error || !data.user) {
        setServerError("بيانات الدخول غير صحيحة. تأكد من البريد الإلكتروني وكلمة المرور.");
        setIsSubmitting(false);
        return;
      }

      const role = (data.user.app_metadata as Record<string, unknown> | undefined)
        ?.role;
      if (role !== "admin") {
        await supabase.auth.signOut();
        setServerError("هذا الحساب لا يملك صلاحيات الدخول إلى لوحة الإدارة.");
        setIsSubmitting(false);
        return;
      }

      toast.success("تم تسجيل الدخول بنجاح");
      router.replace("/admin");
      router.refresh();
    } catch {
      setServerError("حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-purple-soft text-brand-purple">
          <ShieldCheck className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-brand-purple sm:text-2xl">
            تسجيل دخول الإدارة
          </h1>
          <p className="text-xs text-brand-text-secondary sm:text-sm">
            لوحة تحكم أسواق الوحش — مخصصة للمسؤولين فقط
          </p>
        </div>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="admin-email">البريد الإلكتروني</Label>
          <Input
            id="admin-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="admin@example.com"
            className="text-right"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs font-semibold text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="admin-password">كلمة المرور</Label>
          <div className="relative">
            <Input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              autoComplete="current-password"
              placeholder="••••••••"
              className="ps-11 text-right"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isSubmitting}
              aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              className="absolute top-1/2 left-2.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-brand-text-secondary transition-colors hover:bg-brand-muted-bg hover:text-brand-text"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p className="text-xs font-semibold text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full gap-2 text-base"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              <span>جاري التحقق...</span>
            </>
          ) : (
            <>
              <LogIn className="size-5" aria-hidden="true" />
              <span>تسجيل الدخول</span>
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
