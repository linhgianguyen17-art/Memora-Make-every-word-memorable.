import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  jsonError,
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth:login"), 10, 60_000);
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      // Generic message prevents account enumeration.
      return jsonError(401, "Invalid email or password.");
    }

    return NextResponse.json({
      user: { id: data.user.id, email: data.user.email },
    });
  } catch (err) {
    return serverError("auth/login", err);
  }
}
