import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { PageContainer } from "@/components/layout/page-container";
import { BUSINESS_INFO } from "@/data/business";
import { getAdminUser } from "@/lib/supabase/admin-auth";

export const metadata: Metadata = {
  title: "تسجيل دخول الإدارة",
  description: "تسجيل دخول المسؤولين إلى لوحة تحكم أسواق الوحش.",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const existingAdmin = await getAdminUser();
  if (existingAdmin) {
    redirect("/admin");
  }

  const params = await searchParams;

  return (
    <PageContainer className="py-10 sm:py-16">
      <div className="mx-auto max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-3 rounded-2xl"
          >
            <div className="relative size-14 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
              <Image
                src="/images/logo.jpg"
                alt={BUSINESS_INFO.brandArabic}
                fill
                sizes="56px"
                className="object-cover"
                priority
              />
            </div>
            <div className="text-right">
              <span className="block text-xl font-extrabold text-brand-purple">
                {BUSINESS_INFO.brandArabic}
              </span>
              <span className="text-xs font-semibold text-brand-orange">
                {BUSINESS_INFO.brandEnglish}
              </span>
            </div>
          </Link>
        </div>

        <AdminLoginForm initialError={params.error} />

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text-secondary transition-colors hover:text-brand-purple"
          >
            <ArrowRight className="size-4" aria-hidden="true" />
            <span>العودة إلى المتجر</span>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
