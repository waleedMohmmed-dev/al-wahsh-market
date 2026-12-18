"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CART_STORAGE_KEY,
  addItemToCart,
  calculateCartSubtotal,
  calculateTotalQuantity,
  deserializeCart,
  removeCartItem,
  serializeCart,
  updateCartItemQuantity,
} from "@/lib/cart";
import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  isHydrated: boolean;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string) => number;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const stored = window.localStorage.getItem(CART_STORAGE_KEY);
        setItems(deserializeCart(stored));
      } catch {
        setItems([]);
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(items));
    } catch {
      // Ignore storage quota or private-mode errors safely
    }
  }, [items, isHydrated]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => addItemToCart(prev, product, quantity));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => removeCartItem(prev, productId));
  }, []);

  const increaseQuantity = useCallback((productId: string) => {
    setItems((prev) => {
      const found = prev.find((item) => item.product.id === productId);
      if (!found) return prev;
      return updateCartItemQuantity(prev, productId, found.quantity + 1);
    });
  }, []);

  const decreaseQuantity = useCallback((productId: string) => {
    setItems((prev) => {
      const found = prev.find((item) => item.product.id === productId);
      if (!found) return prev;
      return updateCartItemQuantity(prev, productId, found.quantity - 1);
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => updateCartItemQuantity(prev, productId, quantity));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string) => {
      const found = items.find((item) => item.product.id === productId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const totalQuantity = useMemo(() => calculateTotalQuantity(items), [items]);
  const subtotal = useMemo(() => calculateCartSubtotal(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalQuantity,
      subtotal,
      isHydrated,
      addItem,
      removeItem,
      increaseQuantity,
      decreaseQuantity,
      setQuantity,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totalQuantity,
      subtotal,
      isHydrated,
      addItem,
      removeItem,
      increaseQuantity,
      decreaseQuantity,
      setQuantity,
      clearCart,
      getItemQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
