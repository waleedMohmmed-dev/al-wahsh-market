"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronLeft, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { QuantitySelector } from "@/components/cart/quantity-selector";
import { ProductBadge } from "@/components/products/product-badge";
import { ProductPrice } from "@/components/products/product-price";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

interface ProductDetailsProps {
  product: Product;
  category?: Category;
}

export function ProductDetails({ product, category }: ProductDetailsProps) {
  const [selectedQuantity, setSelectedQuantity] = useState<number | null>(null);
  const {
    addItem,
    getItemQuantity,
    isHydrated,
    setQuantity: setCartItemQuantity,
  } = useCart();
  const inCartQuantity = getItemQuantity(product.id);
  const quantity =
    selectedQuantity ?? (inCartQuantity > 0 ? inCartQuantity : 1);

  const handleAdd = () => {
    if (inCartQuantity > 0) {
      setCartItemQuantity(product.id, quantity);
      toast.success(`تم تحديث كمية "${product.name}" في السلة إلى ${quantity}`);
      return;
    }

    addItem(product, quantity);
    toast.success(`تمت إضافة ${quantity} × "${product.name}" إلى السلة`);
  };

  return (
    <div className="space-y-6">
      <nav
        aria-label="مسار الصفحة"
        className="flex flex-wrap items-center gap-1.5 text-sm text-brand-text-secondary"
      >
        <Link href="/" className="hover:text-brand-purple">
          الرئيسية
        </Link>
        <ChevronLeft className="size-4" aria-hidden="true" />
        <Link href="/products" className="hover:text-brand-purple">
          جميع المنتجات
        </Link>
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span className="font-semibold text-brand-text">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-brand-border bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-brand-border bg-brand-muted-bg/40 p-6">
            <div className="absolute top-4 right-4 z-10">
              <ProductBadge product={product} />
            </div>
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-contain p-6"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {category ? (
              <Badge variant="soft-purple">{category.name}</Badge>
            ) : null}
            {product.isAvailable ? (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                <span>متوفر</span>
              </Badge>
            ) : (
              <Badge variant="outline">غير متوفر</Badge>
            )}
          </div>

          <h1 className="text-2xl font-extrabold text-brand-purple sm:text-3xl">
            {product.name}
          </h1>

          <ProductPrice
            price={product.price}
            oldPrice={product.oldPrice}
            size="lg"
          />

          {product.unit ? (
            <p className="text-sm font-medium text-brand-text-secondary">
              العبوة / الوزن:{" "}
              <span className="font-bold text-brand-text">{product.unit}</span>
            </p>
          ) : null}

          <p className="text-base leading-relaxed text-brand-text-secondary">
            {product.description}
          </p>

          <div className="space-y-3 border-t border-brand-border pt-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-brand-text">الكمية:</span>
                <QuantitySelector
                  quantity={quantity}
                  disabled={!isHydrated}
                  onIncrease={() => setSelectedQuantity(Math.min(99, quantity + 1))}
                  onDecrease={() => setSelectedQuantity(Math.max(1, quantity - 1))}
                />
              </div>

              <Button
                type="button"
                size="lg"
                disabled={!product.isAvailable || !isHydrated}
                onClick={handleAdd}
                className="flex-1 gap-2 sm:flex-none sm:min-w-52"
              >
                <ShoppingCart className="size-5" aria-hidden="true" />
                <span>
                  {inCartQuantity > 0 ? "تحديث الكمية في السلة" : "أضف إلى السلة"}
                </span>
              </Button>
            </div>

            <Link href="/cart" className="block sm:inline-block">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="w-full gap-2 sm:min-w-52"
              >
                <span>إتمام الطلب</span>
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {inCartQuantity > 0 ? (
            <p className="text-sm font-medium text-brand-purple">
              يوجد حالياً {inCartQuantity} في{" "}
              <Link href="/cart" className="underline hover:text-brand-orange">
                سلة التسوق
              </Link>
              .
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
