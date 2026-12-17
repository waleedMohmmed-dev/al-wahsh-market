import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "عرض الكل",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8",
        className
      )}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span
            className="h-6 w-1.5 rounded-full bg-brand-orange"
            aria-hidden="true"
          />
          <h2 className="text-2xl font-extrabold tracking-tight text-brand-purple sm:text-3xl">
            {title}
          </h2>
        </div>
        {subtitle ? (
          <p className="text-sm text-brand-text-secondary sm:text-base">
            {subtitle}
          </p>
        ) : null}
      </div>

      {href ? (
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-bold text-brand-purple transition-colors hover:bg-brand-purple-soft"
        >
          <span>{linkLabel}</span>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
