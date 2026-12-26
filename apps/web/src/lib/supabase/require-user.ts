import { createServerSupabaseClient } from "./server";
import { unauthorizedError } from "@/lib/security/errors";

export async function requireAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase: null, user: null, response: unauthorizedError() } as const;
  }

  return { supabase, user, response: null } as const;
}
