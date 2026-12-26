import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { updateProfileSchema } from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { data, error } = await auth.supabase
      .from("profiles")
      .select("id, display_name, avatar_url, timezone, native_language, created_at, updated_at")
      .eq("id", auth.user.id)
      .single();

    if (error) return jsonError(404, "Profile not found.");
    return NextResponse.json({ profile: data });
  } catch (err) {
    return serverError("profile/GET", err);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const patch: Record<string, unknown> = {};
    if (parsed.data.displayName !== undefined)
      patch.display_name = parsed.data.displayName;
    if (parsed.data.avatarUrl !== undefined)
      patch.avatar_url = parsed.data.avatarUrl;
    if (parsed.data.timezone !== undefined) patch.timezone = parsed.data.timezone;
    if (parsed.data.nativeLanguage !== undefined)
      patch.native_language = parsed.data.nativeLanguage;

    const { data, error } = await auth.supabase
      .from("profiles")
      .update(patch)
      .eq("id", auth.user.id)
      .select("id, display_name, avatar_url, timezone, native_language, updated_at")
      .single();

    if (error) return jsonError(400, "Unable to update profile.");
    return NextResponse.json({ profile: data });
  } catch (err) {
    return serverError("profile/PATCH", err);
  }
}
