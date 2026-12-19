import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

export async function getCatalogCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, image_url, description")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    throw error;
  }
  if (!data) {
    throw new Error("Unable to load categories from the database.");
  }

  return data.map((row) => ({
    id: row.slug,
    name: row.name,
    image: row.image_url || "/images/logo.jpg",
    description: row.description,
  }));
}

export async function getCatalogProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const [
    { data: productsData, error: productsError },
    { data: categoriesData, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("id, slug").eq("is_active", true),
  ]);

  if (productsError) {
    throw productsError;
  }
  if (categoriesError) {
    throw categoriesError;
  }
  if (!productsData) {
    throw new Error("Unable to load products from the database.");
  }
  if (!categoriesData) {
    throw new Error("Unable to load product categories from the database.");
  }

  const categorySlugById = new Map<string, string>();
  for (const cat of categoriesData ?? []) {
    categorySlugById.set(cat.id, cat.slug);
  }

  return productsData.flatMap((row) => {
    const categoryId = categorySlugById.get(row.category_id);
    if (!categoryId) {
      return [];
    }

    const price = Number(row.price);
    const oldPrice =
      row.old_price !== null ? Number(row.old_price) : undefined;
    return {
      id: row.slug,
      name: row.name,
      description: row.description,
      price,
      oldPrice,
      image: row.image_url,
      categoryId,
      unit: row.unit ?? undefined,
      isAvailable: row.is_available,
      isFeatured: row.is_featured,
      isBestSeller: row.is_best_seller,
      popularity: row.popularity,
      createdAt: row.created_at,
    };
  });
}

export async function getCatalogProductsBySlugs(
  slugs: string[]
): Promise<Product[]> {
  if (slugs.length === 0) {
    return [];
  }

  const requestedSlugs = new Set(slugs);
  const products = await getCatalogProducts();
  return products.filter((product) => requestedSlugs.has(product.id));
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
