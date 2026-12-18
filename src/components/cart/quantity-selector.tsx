"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "default";
  className?: string;
}

export function QuantitySelector({
  quantity,
  onIncrease,
  onDecrease,
  min = 1,
  max = 99,
  disabled = false,
  size = "default",
  className,
}: QuantitySelectorProps) {
  const isSmall = size === "sm";

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-brand-border bg-white p-0.5",
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size={isSmall ? "icon-sm" : "icon"}
        onClick={onIncrease}
        disabled={disabled || quantity >= max}
        aria-label="زيادة الكمية"
        className={cn(
          "text-brand-purple hover:bg-brand-purple-soft",
          isSmall ? "size-7" : "size-8"
        )}
      >
        <Plus className="size-4" aria-hidden="true" />
      </Button>

      <span
        className={cn(
          "text-center font-bold text-brand-text select-none",
          isSmall ? "min-w-7 text-xs" : "min-w-9 text-sm"
        )}
        aria-live="polite"
      >
        {quantity}
      </span>

      <Button
        type="button"
        variant="ghost"
        size={isSmall ? "icon-sm" : "icon"}
        onClick={onDecrease}
        disabled={disabled || quantity <= min}
        aria-label="تقليل الكمية"
        className={cn(
          "text-brand-text-secondary hover:bg-brand-muted-bg",
          isSmall ? "size-7" : "size-8"
        )}
      >
        <Minus className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
