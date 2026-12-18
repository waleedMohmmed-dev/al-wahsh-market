import type { Metadata } from "next";
import { ExternalLink, Mail, MapPin } from "lucide-react";
import { FacebookIcon, WhatsAppIcon } from "@/components/icons/social-icons";
import { PageContainer } from "@/components/layout/page-container";
import { BUSINESS_INFO } from "@/data/business";
import { generateDirectWhatsAppUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description:
    "تواصل مع أسواق الوحش عبر واتساب أو فيسبوك أو البريد الإلكتروني، أو زرنا في فرع الفيوم.",
};

export default function ContactPage() {
  const whatsappUrl = generateDirectWhatsAppUrl(
    `مرحباً ${BUSINESS_INFO.brandArabic}، أرغب في الاستفسار.`
  );

  return (
    <PageContainer className="py-8 sm:py-12">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold text-brand-purple sm:text-4xl">
          تواصل معنا
        </h1>
        <p className="text-base text-brand-text-secondary">
          يسعدنا تواصلكم معنا للطلبات والاستفسارات في أي وقت.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl bg-brand-purple p-6 text-white shadow-md sm:p-8 lg:col-span-5">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-brand-orange">
              التواصل السريع
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              اطلب أو استفسر مباشرة عبر واتساب
            </h2>
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              فريق {BUSINESS_INFO.brandArabic} جاهز للرد على استفساراتكم
              واستقبال طلباتكم بسهولة.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-6 py-4 text-base font-extrabold text-white shadow-md transition-opacity hover:opacity-95"
            >
              <WhatsAppIcon className="size-5" />
              <span>تواصل عبر واتساب</span>
            </a>
            <p className="text-center text-sm text-white/80">
              رقم الواتساب:{" "}
              <span dir="ltr" className="font-bold text-white">
                {BUSINESS_INFO.whatsappLocal}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
              <MapPin className="size-5" aria-hidden="true" />
            </div>
            <h3 className="mb-1.5 text-base font-bold text-brand-purple">
              العنوان
            </h3>
            <p className="text-sm leading-relaxed text-brand-text-secondary">
              {BUSINESS_INFO.address}
            </p>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-purple-soft text-brand-purple">
              <WhatsAppIcon className="size-5" />
            </div>
            <h3 className="mb-1.5 text-base font-bold text-brand-purple">
              واتساب / الهاتف
            </h3>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="inline-flex items-center gap-1.5 text-base font-bold text-brand-text hover:text-brand-orange"
            >
              <WhatsAppIcon className="size-4 shrink-0 text-[#1A9E4B]" />
              {BUSINESS_INFO.whatsappLocal}
            </a>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-orange-soft text-brand-orange">
              <Mail className="size-5" aria-hidden="true" />
            </div>
            <h3 className="mb-1.5 text-base font-bold text-brand-purple">
              البريد الإلكتروني
            </h3>
            <a
              href={`mailto:${BUSINESS_INFO.email}`}
              className="text-sm font-semibold text-brand-text hover:text-brand-orange break-all"
            >
              {BUSINESS_INFO.email}
            </a>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-brand-purple-soft text-brand-purple">
              <FacebookIcon className="size-5 text-[#1877F2]" />
            </div>
            <h3 className="mb-1.5 text-base font-bold text-brand-purple">
              صفحة فيسبوك
            </h3>
            <a
              href={BUSINESS_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-purple hover:text-brand-orange"
            >
              <FacebookIcon className="size-4 text-[#1877F2]" />
              <span>زيارة صفحة {BUSINESS_INFO.brandArabic}</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
