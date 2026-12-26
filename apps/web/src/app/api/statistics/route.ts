import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { jsonError, serverError } from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const rawDays = Number(new URL(request.url).searchParams.get("days") ?? 30);
    const days = rawDays === 7 ? 7 : rawDays === 90 ? 90 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const [activityRes, cardsRes] = await Promise.all([
      auth.supabase
        .from("daily_activity")
        .select(
          "activity_date, reviews_count, correct_count, new_words_count, study_seconds"
        )
        .eq("user_id", auth.user.id)
        .gte("activity_date", since)
        .order("activity_date", { ascending: true }),
      auth.supabase
        .from("review_cards")
        .select("state, due_at")
        .eq("user_id", auth.user.id),
    ]);

    if (activityRes.error || cardsRes.error) {
      return jsonError(400, "Unable to compute statistics.");
    }

    const cards = cardsRes.data ?? [];
    const nowIso = new Date().toISOString();
    const breakdown = { new: 0, learning: 0, review: 0, mastered: 0 };
    let dueCount = 0;

    for (const c of cards) {
      if (c.state in breakdown) {
        breakdown[c.state as keyof typeof breakdown] += 1;
      }
      if (c.due_at <= nowIso) dueCount += 1;
    }

    const activity = activityRes.data ?? [];
    const totalReviews = activity.reduce((s, d) => s + Number(d.reviews_count), 0);
    const totalCorrect = activity.reduce((s, d) => s + Number(d.correct_count), 0);
    const accuracy =
      totalReviews > 0
        ? Math.round((totalCorrect / totalReviews) * 1000) / 10
        : 0;

    return NextResponse.json({
      days,
      dueCount,
      totalWords: cards.length,
      totalReviews,
      accuracy,
      breakdown,
      activity,
    });
  } catch (err) {
    return serverError("statistics/GET", err);
  }
}
