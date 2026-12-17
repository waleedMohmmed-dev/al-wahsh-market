"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      dir="rtl"
      position="bottom-left"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "font-sans rounded-xl border border-brand-border shadow-lg bg-white text-brand-text",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
