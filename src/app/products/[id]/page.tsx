import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { ProductDetails } from "@/components/products/product-details";
import { RelatedProducts } from "@/components/products/related-products";
import { getCategoryById } from "@/data/categories";
import { getProductById, getRelatedProducts } from "@/data/products";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    return {
      title: "المنتج غير موجود",
    };
  }

  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = getProductById(id);

  if (!product) {
    notFound();
  }

  const category = getCategoryById(product.categoryId);
  const related = getRelatedProducts(product, 4);

  return (
    <PageContainer className="py-8 sm:py-12">
      <ProductDetails product={product} category={category} />
      <RelatedProducts products={related} />
    </PageContainer>
  );
}
