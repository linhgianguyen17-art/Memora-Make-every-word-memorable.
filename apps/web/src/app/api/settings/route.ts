import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { updateSettingsSchema } from "@/lib/validation/schemas";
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
      .from("user_settings")
      .select(
        "user_id, daily_review_goal, daily_new_cards_limit, theme, auto_play_audio, extension_popover_enabled, updated_at"
      )
      .eq("user_id", auth.user.id)
      .single();

    if (error) return jsonError(404, "Settings not found.");
    return NextResponse.json({ settings: data });
  } catch (err) {
    return serverError("settings/GET", err);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const patch: Record<string, unknown> = {};
    if (parsed.data.dailyReviewGoal !== undefined)
      patch.daily_review_goal = parsed.data.dailyReviewGoal;
    if (parsed.data.dailyNewCardsLimit !== undefined)
      patch.daily_new_cards_limit = parsed.data.dailyNewCardsLimit;
    if (parsed.data.theme !== undefined) patch.theme = parsed.data.theme;
    if (parsed.data.autoPlayAudio !== undefined)
      patch.auto_play_audio = parsed.data.autoPlayAudio;
    if (parsed.data.extensionPopoverEnabled !== undefined)
      patch.extension_popover_enabled = parsed.data.extensionPopoverEnabled;

    const { data, error } = await auth.supabase
      .from("user_settings")
      .update(patch)
      .eq("user_id", auth.user.id)
      .select(
        "user_id, daily_review_goal, daily_new_cards_limit, theme, auto_play_audio, extension_popover_enabled, updated_at"
      )
      .single();

    if (error) return jsonError(400, "Unable to update settings.");
    return NextResponse.json({ settings: data });
  } catch (err) {
    return serverError("settings/PATCH", err);
  }
}
