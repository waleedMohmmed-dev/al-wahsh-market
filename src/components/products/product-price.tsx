import { cn, formatPrice } from "@/lib/utils";

interface ProductPriceProps {
  price: number;
  oldPrice?: number;
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function ProductPrice({
  price,
  oldPrice,
  size = "default",
  className,
}: ProductPriceProps) {
  const hasDiscount = typeof oldPrice === "number" && oldPrice > price;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span
        className={cn(
          "font-extrabold text-brand-orange",
          size === "sm" && "text-base",
          size === "default" && "text-lg",
          size === "lg" && "text-2xl sm:text-3xl"
        )}
      >
        {formatPrice(price)}
      </span>
      {hasDiscount ? (
        <span
          className={cn(
            "text-brand-text-secondary line-through",
            size === "lg" ? "text-base" : "text-xs"
          )}
        >
          {formatPrice(oldPrice)}
        </span>
      ) : null}
    </div>
  );
}
