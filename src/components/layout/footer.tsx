import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { BUSINESS_INFO } from "@/data/business";
import { CATEGORIES } from "@/data/categories";
import { generateDirectWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-brand-border bg-white">
      <PageContainer className="py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative size-12 overflow-hidden rounded-xl border border-brand-border">
                <Image
                  src="/images/logo.jpg"
                  alt={BUSINESS_INFO.brandArabic}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-brand-purple">
                  {BUSINESS_INFO.brandArabic}
                </h2>
                <p className="text-xs font-semibold text-brand-orange">
                  {BUSINESS_INFO.sloganShort}
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-brand-text-secondary">
              سوبر ماركت متكامل لاحتياجات البيت اليومية من المواد الغذائية،
              الألبان، المشروبات، والمنظفات مع طلب سهل وسريع لحد باب البيت.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-brand-purple">
              روابط سريعة
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  جميع المنتجات
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  الأقسام
                </Link>
              </li>
              <li>
                <Link
                  href="/offers"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  العروض
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  سلة التسوق
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                >
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-brand-purple">
              الأقسام
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              {CATEGORIES.slice(0, 8).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/categories/${category.id}`}
                    className="text-brand-text-secondary transition-colors hover:text-brand-orange"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-base font-bold text-brand-purple">
              بيانات التواصل
            </h3>
            <ul className="space-y-3 text-sm text-brand-text-secondary">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-brand-orange"
                  aria-hidden="true"
                />
                <span>{BUSINESS_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="size-4 shrink-0 text-brand-orange"
                  aria-hidden="true"
                />
                <a
                  href={generateDirectWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-semibold text-brand-text hover:text-brand-orange"
                >
                  {BUSINESS_INFO.whatsappLocal}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="size-4 shrink-0 text-brand-orange"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-brand-orange"
                >
                  {BUSINESS_INFO.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5 pt-1">
                <a
                  href={generateDirectWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366]/10 px-3 py-1.5 text-xs font-bold text-[#1A9E4B] transition-colors hover:bg-[#25D366]/20"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>واتساب</span>
                </a>
                <a
                  href={BUSINESS_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-purple-soft px-3 py-1.5 text-xs font-bold text-brand-purple transition-colors hover:bg-[#E7DDF5]"
                >
                  <span>فيسبوك</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </PageContainer>

      <div className="border-t border-brand-border bg-brand-bg py-4">
        <PageContainer className="flex flex-col items-center justify-between gap-2 text-center text-xs text-brand-text-secondary sm:flex-row">
          <p>© {year} {BUSINESS_INFO.brandArabic} ({BUSINESS_INFO.brandEnglish}). جميع الحقوق محفوظة.</p>
          <p>{BUSINESS_INFO.sloganSecondary}</p>
        </PageContainer>
      </div>
    </footer>
  );
}
