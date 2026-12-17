export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  image: string;
  categoryId: string;
  unit?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isOnSale: boolean;
  popularity: number;
  createdAt: string;
}

export type ProductSortOption =
  | "most-popular"
  | "newest"
  | "price-asc"
  | "price-desc";
