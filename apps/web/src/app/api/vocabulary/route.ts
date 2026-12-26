import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { createUserVocabularySchema } from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const params = new URL(request.url).searchParams;
    const archived = params.get("archived") === "true";

    const { data, error } = await auth.supabase
      .from("user_vocabulary")
      .select(
        `
        id, vocabulary_id, custom_meaning, custom_example, personal_note,
        tags, source_url, source_context, is_archived, created_at, updated_at,
        vocabulary (id, word, phonetic, audio_url, part_of_speech, definitions, examples, synonyms, antonyms),
        review_cards (id, state, ease_factor, interval_days, repetitions, lapses, due_at, last_reviewed_at)
        `
      )
      .eq("user_id", auth.user.id)
      .eq("is_archived", archived)
      .order("created_at", { ascending: false });

    if (error) return jsonError(400, "Unable to fetch vocabulary.");
    return NextResponse.json({ items: data ?? [] });
  } catch (err) {
    return serverError("vocabulary/GET", err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = createUserVocabularySchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    // Ensure shared vocabulary entry exists.
    const { data: vocabEntry, error: vocabErr } = await auth.supabase
      .from("vocabulary")
      .select("id")
      .eq("id", parsed.data.vocabularyId)
      .single();

    if (vocabErr || !vocabEntry) {
      return jsonError(404, "Shared vocabulary entry not found.");
    }

    const { data: saved, error: saveErr } = await auth.supabase
      .from("user_vocabulary")
      .insert({
        user_id: auth.user.id,
        vocabulary_id: parsed.data.vocabularyId,
        custom_meaning: parsed.data.customMeaning ?? null,
        custom_example: parsed.data.customExample ?? null,
        personal_note: parsed.data.personalNote,
        tags: parsed.data.tags,
        source_url: parsed.data.sourceUrl ?? null,
        source_context: parsed.data.sourceContext ?? null,
      })
      .select("id, vocabulary_id, personal_note, tags, created_at")
      .single();

    if (saveErr || !saved) {
      return jsonError(409, "Word is already saved in your library.");
    }

    // Create initial SRS review card.
    const { error: cardErr } = await auth.supabase
      .from("review_cards")
      .insert({
        user_id: auth.user.id,
        user_vocabulary_id: saved.id,
        state: "new",
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
      });

    if (cardErr) {
      return serverError("vocabulary/POST:review_card", cardErr);
    }

    if (parsed.data.collectionId) {
      await auth.supabase.from("collection_words").insert({
        collection_id: parsed.data.collectionId,
        user_vocabulary_id: saved.id,
      });
    }

    return NextResponse.json({ item: saved }, { status: 201 });
  } catch (err) {
    return serverError("vocabulary/POST", err);
  }
}
