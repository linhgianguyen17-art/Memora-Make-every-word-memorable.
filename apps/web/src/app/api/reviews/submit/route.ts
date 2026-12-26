import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { submitReviewSchema } from "@/lib/validation/schemas";
import { scheduleReview } from "@/lib/srs/sm2";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  jsonError,
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";
import type { ReviewState } from "@/types/database";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "reviews:submit"), 60, 60_000);
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = submitReviewSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { data: card, error: cardErr } = await auth.supabase
      .from("review_cards")
      .select("id, state, ease_factor, interval_days, repetitions, lapses")
      .eq("id", parsed.data.reviewCardId)
      .eq("user_id", auth.user.id)
      .single();

    if (cardErr || !card) {
      return jsonError(404, "Review card not found.");
    }

    const next = scheduleReview(
      {
        state: card.state as ReviewState,
        easeFactor: Number(card.ease_factor),
        intervalDays: Number(card.interval_days),
        repetitions: Number(card.repetitions),
        lapses: Number(card.lapses),
      },
      parsed.data.rating
    );

    const { data: updated, error: rpcErr } = await auth.supabase.rpc(
      "submit_review_atomic",
      {
        p_review_card_id: card.id,
        p_rating: parsed.data.rating,
        p_next_state: next.state,
        p_next_interval_days: next.intervalDays,
        p_next_ease_factor: next.easeFactor,
        p_next_repetitions: next.repetitions,
        p_next_lapses: next.lapses,
        p_next_due_at: next.dueAt,
        p_session_id: parsed.data.sessionId ?? null,
        p_response_time_ms: parsed.data.responseTimeMs ?? null,
      }
    );

    if (rpcErr) {
      return serverError("reviews/submit:rpc", rpcErr);
    }

    return NextResponse.json({ card: updated, schedule: next });
  } catch (err) {
    return serverError("reviews/submit/POST", err);
  }
}
