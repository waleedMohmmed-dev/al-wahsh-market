"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Shield, X } from "lucide-react";
import { CartIcon } from "@/components/cart/cart-icon";
import { WhatsAppIcon } from "@/components/icons/social-icons";
import { DesktopNavigation } from "@/components/layout/desktop-navigation";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { PageContainer } from "@/components/layout/page-container";
import { SearchBar } from "@/components/shared/search-bar";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO } from "@/data/business";
import { generateDirectWhatsAppUrl } from "@/lib/whatsapp";

export function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleSearchSubmit = () => {
    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
    setMobileSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-md">
      <div className="bg-brand-purple py-1.5 text-center text-xs font-medium text-white">
        <PageContainer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-between">
          <span>{BUSINESS_INFO.sloganPrimary}</span>
          <span className="hidden text-white/90 sm:inline">
            {BUSINESS_INFO.sloganSecondary} • واتساب:{" "}
            <span dir="ltr" className="font-bold text-brand-orange">
              {BUSINESS_INFO.whatsappLocal}
            </span>
          </span>
        </PageContainer>
      </div>

      <PageContainer>
        <div className="flex h-16 items-center justify-between gap-3 sm:h-18">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <MobileNavigation />
            <Link
              href="/admin/login"
              aria-label="Admin Panel"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#F58213] px-2.5 text-[11px] font-bold text-white shadow-xs transition-colors hover:bg-brand-orange-hover sm:h-9 sm:px-3 sm:text-xs"
            >
              <Shield className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
            >
              <div className="relative size-11 overflow-hidden rounded-xl border border-brand-border bg-white shadow-xs sm:size-12">
                <Image
                  src="/images/logo.jpg"
                  alt={BUSINESS_INFO.brandArabic}
                  fill
                  sizes="48px"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-extrabold text-brand-purple sm:text-lg">
                  {BUSINESS_INFO.brandArabic}
                </span>
                <span className="hidden text-[11px] font-medium text-brand-text-secondary sm:block">
                  {BUSINESS_INFO.sloganSecondary}
                </span>
              </div>
            </Link>
          </div>

          <DesktopNavigation />

          <div className="hidden max-w-xs flex-1 md:block lg:max-w-sm">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearchSubmit}
              placeholder="ابحث عن منتج..."
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label={mobileSearchOpen ? "إغلاق البحث" : "بحث"}
              className="md:hidden"
            >
              {mobileSearchOpen ? (
                <X className="size-5 text-brand-purple" aria-hidden="true" />
              ) : (
                <Search className="size-5 text-brand-purple" aria-hidden="true" />
              )}
            </Button>

            <a
              href={generateDirectWhatsAppUrl(
                `مرحباً ${BUSINESS_INFO.brandArabic}، أرغب في الطلب.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="طلب سريع عبر واتساب"
              className="hidden h-10 items-center gap-2 rounded-xl bg-[#25D366] px-3.5 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-95 sm:inline-flex"
            >
              <WhatsAppIcon className="size-4" />
              <span className="hidden xl:inline">واتساب</span>
            </a>

            <CartIcon />
          </div>
        </div>

        {mobileSearchOpen ? (
          <div className="border-t border-brand-border py-3 md:hidden">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearchSubmit}
              autoFocus
            />
          </div>
        ) : null}
      </PageContainer>
    </header>
  );
}
