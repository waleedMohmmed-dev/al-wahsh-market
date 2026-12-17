import type { Product } from "@/types/product";

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
}

export interface CheckoutFormValues {
  fullName: string;
  phone: string;
  address: string;
  notes?: string;
}
