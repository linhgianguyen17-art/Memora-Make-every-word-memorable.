import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  jsonError,
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth:register"), 5, 60_000);
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const supabase = await createServerSupabaseClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${appUrl}/api/auth/verify`,
        data: parsed.data.displayName
          ? { display_name: parsed.data.displayName }
          : undefined,
      },
    });

    if (error) {
      return jsonError(400, "Unable to complete registration.");
    }

    return NextResponse.json(
      {
        user: data.user ? { id: data.user.id, email: data.user.email } : null,
        requiresEmailVerification: !data.session,
      },
      { status: 201 }
    );
  } catch (err) {
    return serverError("auth/register", err);
  }
}
