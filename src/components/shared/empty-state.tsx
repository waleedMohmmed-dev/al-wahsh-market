import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon = ShoppingBag,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-white px-6 py-14 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-purple-soft text-brand-purple">
        <Icon className="size-8" aria-hidden="true" />
      </div>
      <h3 className="mb-2 text-xl font-bold text-brand-text">{title}</h3>
      <p className="mb-6 max-w-md text-sm leading-relaxed text-brand-text-secondary">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <Link href={actionHref}>
          <Button size="lg">{actionLabel}</Button>
        </Link>
      ) : null}
      {actionLabel && onAction && !actionHref ? (
        <Button size="lg" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
