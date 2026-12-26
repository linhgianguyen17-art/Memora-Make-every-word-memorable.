import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { jsonError, serverError } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const rawLimit = Number(new URL(request.url).searchParams.get("limit") ?? 20);
    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(100, Math.floor(rawLimit)))
      : 20;

    const { data, error } = await auth.supabase
      .from("review_cards")
      .select(
        `
        id, state, ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at,
        user_vocabulary (
          id, custom_meaning, custom_example, personal_note, tags,
          vocabulary (id, word, phonetic, audio_url, part_of_speech, definitions, examples)
        )
        `
      )
      .eq("user_id", auth.user.id)
      .lte("due_at", new Date().toISOString())
      .order("due_at", { ascending: true })
      .limit(limit);

    if (error) return jsonError(400, "Unable to load due review cards.");
    return NextResponse.json({ cards: data ?? [] });
  } catch (err) {
    return serverError("reviews/due/GET", err);
  }
}
