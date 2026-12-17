import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types/product";

export function getOfferProducts(): Product[] {
  return PRODUCTS.filter(
    (product) =>
      product.isOnSale &&
      typeof product.oldPrice === "number" &&
      product.oldPrice > product.price
  );
}
