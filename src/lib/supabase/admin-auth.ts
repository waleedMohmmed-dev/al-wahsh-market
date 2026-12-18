import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface AdminUser {
  id: string;
  email: string;
}

/**
 * Verifies the current Supabase user on the server and checks `app_metadata.role === 'admin'`.
 * Returns null if unauthenticated or not an administrator.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const role = (user.app_metadata as Record<string, unknown> | undefined)?.role;
  if (role !== "admin" || !user.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
  };
}

/**
 * Server Component / page guard for `/admin` routes.
 * Redirects unauthenticated or non-admin users to `/admin/login`.
 */
export async function requireAdminUser(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

/**
 * Server Action / Route Handler guard for administrative mutations.
 * Throws an error if the caller is not an authenticated administrator.
 */
export async function assertAdminUser(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) {
    throw new Error("غير مصرح لك بتنفيذ هذا الإجراء.");
  }
  return admin;
}
