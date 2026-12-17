"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { QuantitySelector } from "@/components/cart/quantity-selector";
import { ProductBadge } from "@/components/products/product-badge";
import { ProductPrice } from "@/components/products/product-price";
import { Button } from "@/components/ui/button";
import { getCategoryById } from "@/data/categories";
import { useCart } from "@/hooks/use-cart";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem, getItemQuantity, increaseQuantity, decreaseQuantity, removeItem } =
    useCart();
  const quantityInCart = getItemQuantity(product.id);
  const category = getCategoryById(product.categoryId);

  const handleAddToCart = () => {
    addItem(product, 1);
    toast.success(`تمت إضافة "${product.name}" إلى السلة`);
  };

  const handleDecrease = () => {
    if (quantityInCart <= 1) {
      removeItem(product.id);
      toast.info(`تمت إزالة "${product.name}" من السلة`);
      return;
    }
    decreaseQuantity(product.id);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-purple/25 hover:shadow-md">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square w-full overflow-hidden border-b border-brand-border/60 bg-white p-4"
      >
        <div className="absolute top-3 right-3 z-10">
          <ProductBadge product={product} />
        </div>
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        {category ? (
          <Link
            href={`/categories/${category.id}`}
            className="mb-1 text-xs font-medium text-brand-text-secondary transition-colors hover:text-brand-purple"
          >
            {category.name}
          </Link>
        ) : null}

        <Link href={`/products/${product.id}`} className="mb-2 block">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug text-brand-text transition-colors group-hover:text-brand-purple sm:text-base">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto space-y-3 pt-2">
          <ProductPrice price={product.price} oldPrice={product.oldPrice} />

          {!product.isAvailable ? (
            <Button disabled variant="outline" className="w-full" size="sm">
              غير متوفر حالياً
            </Button>
          ) : quantityInCart > 0 ? (
            <div className="flex items-center justify-between gap-2">
              <QuantitySelector
                size="sm"
                min={0}
                quantity={quantityInCart}
                onIncrease={() => increaseQuantity(product.id)}
                onDecrease={handleDecrease}
                className="w-full justify-between"
              />
            </div>
          ) : (
            <Button
              type="button"
              onClick={handleAddToCart}
              size="sm"
              className="w-full"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              <span>أضف للسلة</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
