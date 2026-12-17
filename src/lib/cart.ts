import { getProductById } from "@/data/products";
import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export const CART_STORAGE_KEY = "aswaq_elwahsh_cart_v1";

interface StoredCartEntry {
  productId: string;
  quantity: number;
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

export function serializeCart(items: CartItem[]): string {
  const payload: StoredCartEntry[] = items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
  }));
  return JSON.stringify(payload);
}

export function deserializeCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const hydrated: CartItem[] = [];
    for (const entry of parsed) {
      if (
        typeof entry === "object" &&
        entry !== null &&
        "productId" in entry &&
        "quantity" in entry &&
        typeof (entry as StoredCartEntry).productId === "string" &&
        typeof (entry as StoredCartEntry).quantity === "number"
      ) {
        const product = getProductById((entry as StoredCartEntry).productId);
        if (product && product.isAvailable) {
          hydrated.push({
            product,
            quantity: sanitizeQuantity((entry as StoredCartEntry).quantity),
          });
        }
      }
    }
    return hydrated;
  } catch {
    return [];
  }
}
