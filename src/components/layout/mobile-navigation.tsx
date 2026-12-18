"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, X } from "lucide-react";
import { NAV_LINKS } from "@/components/layout/desktop-navigation";
import { WhatsAppIcon } from "@/components/icons/social-icons";
import { Button } from "@/components/ui/button";
import { BUSINESS_INFO } from "@/data/business";
import { generateDirectWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="فتح القائمة"
        aria-expanded={open}
      >
        <Menu className="size-5 text-brand-purple" aria-hidden="true" />
      </Button>

      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex"
              role="dialog"
              aria-modal="true"
              aria-label="قائمة التنقل"
            >
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                onClick={() => setOpen(false)}
              />

              <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-brand-purple p-5 text-white shadow-2xl">
                <div className="mb-6 flex items-center justify-between border-b border-white/20 pb-4">
                  <div>
                    <p className="text-lg font-extrabold text-white">
                      {BUSINESS_INFO.brandArabic}
                    </p>
                    <p className="text-xs text-white/75">
                      {BUSINESS_INFO.sloganShort}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setOpen(false)}
                    aria-label="إغلاق القائمة"
                    className="text-white hover:bg-white/10 hover:text-white"
                  >
                    <X className="size-5" aria-hidden="true" />
                  </Button>
                </div>

                <nav
                  className="flex flex-1 flex-col gap-1.5"
                  aria-label="قائمة الجوال"
                >
                  {NAV_LINKS.map((link) => {
                    const isActive =
                      link.href === "/"
                        ? pathname === "/"
                        : pathname === link.href ||
                          pathname.startsWith(`${link.href}/`);

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition-colors",
                          isActive
                            ? "bg-white/15 text-white"
                            : "text-white/90 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}

                  <Link
                    href="/cart"
                    onClick={() => setOpen(false)}
                    className="mt-2 flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-base font-semibold text-white/90 hover:bg-white/10 hover:text-white"
                  >
                    <ShoppingCart
                      className="size-5 text-brand-orange"
                      aria-hidden="true"
                    />
                    <span>سلة التسوق</span>
                  </Link>
                </nav>

                <div className="mt-auto border-t border-white/20 pt-4">
                  <a
                    href={generateDirectWhatsAppUrl(
                      `مرحباً ${BUSINESS_INFO.brandArabic}، أرغب في الاستفسار.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-xs transition-opacity hover:opacity-95"
                  >
                    <WhatsAppIcon className="size-5" />
                    <span>تواصل عبر واتساب</span>
                  </a>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
