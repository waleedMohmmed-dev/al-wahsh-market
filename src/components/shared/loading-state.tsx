import { cn } from "@/lib/utils";

interface LoadingStateProps {
  count?: number;
  className?: string;
}

export function LoadingState({ count = 8, className }: LoadingStateProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4",
        className
      )}
      aria-busy="true"
      aria-label="جاري التحميل"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-brand-border bg-white p-3.5"
        >
          <div className="mb-3 aspect-square w-full animate-pulse rounded-xl bg-brand-muted-bg" />
          <div className="mb-2 h-4 w-3/4 animate-pulse rounded bg-brand-muted-bg" />
          <div className="mb-4 h-4 w-1/2 animate-pulse rounded bg-brand-muted-bg" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-brand-muted-bg" />
        </div>
      ))}
    </div>
  );
}
