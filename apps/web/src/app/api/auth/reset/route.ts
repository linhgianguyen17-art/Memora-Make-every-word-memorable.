import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { resetPasswordSchema } from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { error } = await auth.supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return jsonError(400, "Unable to update password.");
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError("auth/reset", err);
  }
}
