"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success("تم تسجيل الخروج بنجاح");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("تعذر تسجيل الخروج، حاول مرة أخرى");
      setIsLoggingOut(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="default"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="gap-2 border-red-200 text-destructive hover:bg-red-50 hover:text-destructive"
    >
      {isLoggingOut ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="size-4" aria-hidden="true" />
      )}
      <span>تسجيل الخروج</span>
    </Button>
  );
}
