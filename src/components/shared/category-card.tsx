import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/category";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/categories/${category.id}`}
      className="group flex flex-col items-center rounded-2xl border border-brand-border bg-white p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-md"
    >
      <div className="relative mb-3 size-24 overflow-hidden rounded-2xl border border-brand-border/60 bg-white p-2 shadow-2xs sm:size-28">
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="112px"
          className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <h3 className="text-sm font-bold text-brand-text transition-colors group-hover:text-brand-purple sm:text-base">
        {category.name}
      </h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-brand-text-secondary">
        {category.description}
      </p>
    </Link>
  );
}
