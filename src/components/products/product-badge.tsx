import { Badge } from "@/components/ui/badge";
import { calculateDiscountPercentage } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductBadgeProps {
  product: Product;
}

export function ProductBadge({ product }: ProductBadgeProps) {
  const discount =
    product.oldPrice !== undefined && product.oldPrice > product.price
      ? calculateDiscountPercentage(product.price, product.oldPrice)
      : null;

  if (discount) {
    return <Badge variant="default">خصم {discount}٪</Badge>;
  }

  if (product.isBestSeller) {
    return <Badge variant="secondary">الأكثر طلباً</Badge>;
  }

  if (product.isFeatured) {
    return <Badge variant="soft-purple">مميز</Badge>;
  }

  return null;
}
