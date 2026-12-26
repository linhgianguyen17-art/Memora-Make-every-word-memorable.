import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { recoverSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "auth:recover"), 3, 60_000);
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const body = await request.json().catch(() => null);
    const parsed = recoverSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const supabase = await createServerSupabaseClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${appUrl}/api/auth/verify?next=/reset-password`,
    });

    // Always return success message to prevent email enumeration.
    return NextResponse.json({
      message: "If an account exists for that email, a recovery link has been sent.",
    });
  } catch (err) {
    return serverError("auth/recover", err);
  }
}
