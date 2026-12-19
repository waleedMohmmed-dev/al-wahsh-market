import { getProductById } from "@/data/products";
import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export const CART_STORAGE_KEY = "aswaq_elwahsh_cart_v1";

export interface StoredCartEntry {
  productId: string;
  quantity: number;
  product?: Product;
}

function isProductSnapshot(
  value: unknown,
  productId: string
): value is Product {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;
  return (
    product.id === productId &&
    typeof product.name === "string" &&
    typeof product.description === "string" &&
    typeof product.price === "number" &&
    (product.oldPrice === undefined || typeof product.oldPrice === "number") &&
    typeof product.image === "string" &&
    typeof product.categoryId === "string" &&
    (product.unit === undefined || typeof product.unit === "string") &&
    typeof product.isAvailable === "boolean" &&
    typeof product.isFeatured === "boolean" &&
    typeof product.isBestSeller === "boolean" &&
    typeof product.popularity === "number" &&
    typeof product.createdAt === "string"
  );
}

export function sanitizeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.max(1, Math.min(99, Math.floor(quantity)));
}

export function calculateItemTotal(item: CartItem): number {
  return item.product.price * item.quantity;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
}

export function calculateTotalQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function addItemToCart(
  items: CartItem[],
  product: Product,
  quantity = 1
): CartItem[] {
  if (!product || !product.isAvailable) return items;
  const safeQty = sanitizeQuantity(quantity);
  const existingIndex = items.findIndex(
    (item) => item.product.id === product.id
  );

  if (existingIndex > -1) {
    return items.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: sanitizeQuantity(item.quantity + safeQty) }
        : item
    );
  }

  return [...items, { product, quantity: safeQty }];
}

export function updateCartItemQuantity(
  items: CartItem[],
  productId: string,
  quantity: number
): CartItem[] {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return removeCartItem(items, productId);
  }
  const safeQty = sanitizeQuantity(quantity);
  return items.map((item) =>
    item.product.id === productId ? { ...item, quantity: safeQty } : item
  );
}

export function removeCartItem(
  items: CartItem[],
  productId: string
): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

export function serializeCart(
  items: CartItem[],
  preservedEntries: StoredCartEntry[] = []
): string {
  const payload: StoredCartEntry[] = items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
    product: item.product,
  }));

  const knownProductIds = new Set(payload.map((entry) => entry.productId));
  for (const entry of preservedEntries) {
    if (!knownProductIds.has(entry.productId)) {
      payload.push(entry);
    }
  }

  return JSON.stringify(payload);
}

export function getStoredCartEntries(raw: string | null): StoredCartEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (typeof entry !== "object" || entry === null) {
        return [];
      }

      const candidate = entry as Record<string, unknown>;
      if (
        typeof candidate.productId !== "string" ||
        typeof candidate.quantity !== "number" ||
        !Number.isFinite(candidate.quantity)
      ) {
        return [];
      }

      const productId = candidate.productId;
      const product = isProductSnapshot(candidate.product, productId)
        ? candidate.product
        : undefined;

      return [
        {
          productId,
          quantity: sanitizeQuantity(candidate.quantity),
          ...(product ? { product } : {}),
        },
      ];
    });
  } catch {
    console.warn("Unable to parse the saved shopping cart.");
    return [];
  }
}

export function deserializeCart(raw: string | null): CartItem[] {
  return getStoredCartEntries(raw).flatMap((entry) => {
    const product = entry.product ?? getProductById(entry.productId);
    if (!product || !product.isAvailable) {
      return [];
    }

    return [{ product, quantity: entry.quantity }];
  });
}
