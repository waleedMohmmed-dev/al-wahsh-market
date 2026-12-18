import { CATEGORIES } from "@/data/categories";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

export async function getCatalogCategories(): Promise<Category[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("categories")
      .select("slug, name, image_url, description")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data) {
      return CATEGORIES;
    }

    return data.map((row) => ({
      id: row.slug,
      name: row.name,
      image: row.image_url || "/images/logo.jpg",
      description: row.description,
    }));
  } catch {
    return CATEGORIES;
  }
}

export async function getCatalogProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const [
    { data: productsData, error: productsError },
    { data: categoriesData },
    { data: offersData, error: offersError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("id, slug").eq("is_active", true),
    supabase
      .from("offers")
      .select("product_id, discount_type, discount_value, starts_at, ends_at")
      .eq("is_active", true),
  ]);

  if (productsError) {
    throw productsError;
  }
  if (offersError) {
    throw offersError;
  }
  if (!productsData) {
    throw new Error("Unable to load products from the database.");
  }

  const categorySlugById = new Map<string, string>();
  for (const cat of categoriesData ?? []) {
    categorySlugById.set(cat.id, cat.slug);
  }

  const nowMs = Date.now();
  const activeOfferByProductId = new Map<
    string,
    { discount_type: string; discount_value: number }
  >();

  for (const offer of offersData ?? []) {
    const startsMs = new Date(offer.starts_at).getTime();
    const endsMs = offer.ends_at ? new Date(offer.ends_at).getTime() : null;
    if (startsMs <= nowMs && (endsMs === null || endsMs > nowMs)) {
      activeOfferByProductId.set(offer.product_id, {
        discount_type: offer.discount_type,
        discount_value: Number(offer.discount_value),
      });
    }
  }

  return productsData.map((row) => {
    const basePrice = Number(row.price);
    const baseOldPrice =
      row.old_price !== null ? Number(row.old_price) : undefined;
    const activeOffer = activeOfferByProductId.get(row.id);

    let price = basePrice;
    let oldPrice = baseOldPrice;
    let isOnSale = row.is_on_sale;

    if (activeOffer) {
      const discountAmount =
        activeOffer.discount_type === "percentage"
          ? (basePrice * activeOffer.discount_value) / 100
          : activeOffer.discount_value;
      const discounted = Math.max(
        0,
        Number((basePrice - discountAmount).toFixed(2))
      );
      if (
        discounted < basePrice &&
        (!baseOldPrice || baseOldPrice <= basePrice)
      ) {
        // Preserve existing seed behavior where product.price already reflects old_price - discount_value
        // Only adjust if product didn't already have a higher old_price
        price = discounted;
        oldPrice = basePrice;
        isOnSale = true;
      }
    }

    return {
      id: row.slug,
      name: row.name,
      description: row.description,
      price,
      oldPrice,
      image: row.image_url,
      categoryId: categorySlugById.get(row.category_id) ?? row.category_id,
      unit: row.unit ?? undefined,
      isAvailable: row.is_available,
      isFeatured: row.is_featured,
      isBestSeller: row.is_best_seller,
      isOnSale,
      popularity: row.popularity,
      createdAt: row.created_at,
    };
  });
}

export async function getCatalogFeaturedProducts(): Promise<Product[]> {
  const products = await getCatalogProducts();
  return products.filter((product) => product.isFeatured).slice(0, 8);
}

export async function getCatalogProductById(
  slugOrId: string
): Promise<Product | undefined> {
  let normalizedSlug = slugOrId;
  try {
    normalizedSlug = decodeURIComponent(slugOrId);
  } catch (error) {
    if (!(error instanceof URIError)) {
      throw error;
    }
  }

  const products = await getCatalogProducts();
  return products.find((item) => item.id === normalizedSlug);
}

export async function getCatalogRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const products = await getCatalogProducts();
  const sameCategory = products.filter(
    (item) => item.categoryId === product.categoryId && item.id !== product.id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = products.filter(
    (item) => item.categoryId !== product.categoryId && item.id !== product.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}
