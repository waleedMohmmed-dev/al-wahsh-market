"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { getCartProductsAction } from "@/app/checkout/actions";
import {
  CART_STORAGE_KEY,
  addItemToCart,
  calculateCartSubtotal,
  calculateTotalQuantity,
  deserializeCart,
  getStoredCartEntries,
  removeCartItem,
  serializeCart,
  updateCartItemQuantity,
} from "@/lib/cart";
import type { CartItem } from "@/types/cart";
import type { StoredCartEntry } from "@/lib/cart";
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
  const [canPersist, setCanPersist] = useState(false);
  const unresolvedEntries = useRef<StoredCartEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    const hydrateCart = async () => {
      let raw: string | null;
      try {
        raw = window.localStorage.getItem(CART_STORAGE_KEY);
      } catch (error) {
        console.error("Unable to read the saved shopping cart.", error);
        toast.error("تعذر قراءة سلة التسوق المحفوظة.");
        if (!cancelled) {
          setIsHydrated(true);
        }
        return;
      }

      const entries = getStoredCartEntries(raw);
      const savedItems = deserializeCart(raw);
      const savedProductIds = new Set(
        savedItems.map((item) => item.product.id)
      );
      unresolvedEntries.current = entries.filter(
        (entry) => !savedProductIds.has(entry.productId)
      );

      if (!cancelled) {
        setItems(savedItems);
        setCanPersist(true);
        setIsHydrated(true);
      }

      if (entries.length === 0) {
        unresolvedEntries.current = [];
        return;
      }

      try {
        const liveProducts = await getCartProductsAction(
          entries.map((entry) => entry.productId)
        );
        if (cancelled) return;

        const productsById = new Map(
          liveProducts.map((product) => [product.id, product])
        );
        setItems((currentItems) => {
          const currentItemsById = new Map(
            currentItems.map((item) => [item.product.id, item])
          );
          const refreshedItems = entries.flatMap((entry) => {
            const product = productsById.get(entry.productId);
            const currentItem = currentItemsById.get(entry.productId);
            if (
              !product ||
              !product.isAvailable ||
              (savedProductIds.has(entry.productId) && !currentItem)
            ) {
              return [];
            }
            return [
              {
                product,
                quantity: currentItem?.quantity ?? entry.quantity,
              },
            ];
          });
          const savedIds = new Set(entries.map((entry) => entry.productId));
          const newlyAddedItems = currentItems.filter(
            (item) => !savedIds.has(item.product.id)
          );
          return [...refreshedItems, ...newlyAddedItems];
        });
        unresolvedEntries.current = [];

        const unavailableCount = entries.filter((entry) => {
          const product = productsById.get(entry.productId);
          return !product || !product.isAvailable;
        }).length;
        if (unavailableCount > 0) {
          toast.warning("أُزيلت من السلة منتجات لم تعد متاحة.");
        }
      } catch (error) {
        if (cancelled) return;
        console.error("Unable to refresh saved cart products.", error);
        toast.error("تعذر تحديث أسعار السلة. ستظل بياناتها المحفوظة كما هي.");
      }
    };

    void hydrateCart();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated || !canPersist) return;
    try {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        serializeCart(items, unresolvedEntries.current)
      );
    } catch (error) {
      console.error("Unable to save the shopping cart.", error);
    }
  }, [items, isHydrated, canPersist]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setCanPersist(true);
    setItems((prev) => addItemToCart(prev, product, quantity));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCanPersist(true);
    setItems((prev) => removeCartItem(prev, productId));
  }, []);

  const increaseQuantity = useCallback((productId: string) => {
    setCanPersist(true);
    setItems((prev) => {
      const found = prev.find((item) => item.product.id === productId);
      if (!found) return prev;
      return updateCartItemQuantity(prev, productId, found.quantity + 1);
    });
  }, []);

  const decreaseQuantity = useCallback((productId: string) => {
    setCanPersist(true);
    setItems((prev) => {
      const found = prev.find((item) => item.product.id === productId);
      if (!found) return prev;
      return updateCartItemQuantity(prev, productId, found.quantity - 1);
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setCanPersist(true);
    setItems((prev) => updateCartItemQuantity(prev, productId, quantity));
  }, []);

  const clearCart = useCallback(() => {
    unresolvedEntries.current = [];
    setCanPersist(true);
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
