import type { Metadata } from "next";
import { Tajawal } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { MainLayout } from "@/components/layout/main-layout";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/context/cart-context";
import { BUSINESS_INFO } from "@/data/business";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BUSINESS_INFO.brandArabic} — ${BUSINESS_INFO.sloganShort}`,
    template: `%s | ${BUSINESS_INFO.brandArabic}`,
  },
  description:
    "أسواق الوحش بالفيوم — كل احتياجات بيتك في مكان واحد: زيوت وسمن، سكر وأرز ومكرونة، ألبان وجبن، مشروبات، منظفات ومعلبات. اطلب نجيلك لحد باب البيت.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/images/logo.jpg",
    apple: "/images/logo.jpg",
  },
  openGraph: {
    title: `${BUSINESS_INFO.brandArabic} — ${BUSINESS_INFO.sloganShort}`,
    description:
      "كل احتياجات بيتك في مكان واحد، اختار منتجاتك واطلب بسهولة، وهنوصلك لحد باب البيت.",
    locale: "ar_EG",
    type: "website",
    siteName: BUSINESS_INFO.brandArabic,
    images: [
      {
        url: "/images/logo.jpg",
        alt: BUSINESS_INFO.brandArabic,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body className="min-h-screen bg-brand-bg font-sans text-brand-text antialiased">
        <CartProvider>
          <MainLayout>{children}</MainLayout>
          <Toaster />
        </CartProvider>
        {process.env.NODE_ENV === "production" ? <Analytics /> : null}
      </body>
    </html>
  );
}
