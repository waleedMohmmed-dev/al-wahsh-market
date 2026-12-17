export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

/**
 * Reads and validates the public Supabase environment variables.
 * Safe for both browser and server usage (only reads NEXT_PUBLIC_* variables).
 */
export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL environment variable for Supabase."
    );
  }

  if (!anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable for Supabase."
    );
  }

  return { url, anonKey };
}
