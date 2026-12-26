import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import {
  updateUserVocabularySchema,
  uuidSchema,
} from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "Invalid vocabulary id.");
    }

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
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .single();

    if (error || !data) return jsonError(404, "Vocabulary item not found.");
    return NextResponse.json({ item: data });
  } catch (err) {
    return serverError("vocabulary/[id]/GET", err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "Invalid vocabulary id.");
    }

    const body = await request.json().catch(() => null);
    const parsed = updateUserVocabularySchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const patch: Record<string, unknown> = {};
    if (parsed.data.customMeaning !== undefined)
      patch.custom_meaning = parsed.data.customMeaning;
    if (parsed.data.customExample !== undefined)
      patch.custom_example = parsed.data.customExample;
    if (parsed.data.personalNote !== undefined)
      patch.personal_note = parsed.data.personalNote;
    if (parsed.data.tags !== undefined) patch.tags = parsed.data.tags;
    if (parsed.data.isArchived !== undefined)
      patch.is_archived = parsed.data.isArchived;

    const { data, error } = await auth.supabase
      .from("user_vocabulary")
      .update(patch)
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .select("id, custom_meaning, custom_example, personal_note, tags, is_archived, updated_at")
      .single();

    if (error || !data) return jsonError(404, "Vocabulary item not found.");
    return NextResponse.json({ item: data });
  } catch (err) {
    return serverError("vocabulary/[id]/PATCH", err);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { id } = await context.params;
    if (!uuidSchema.safeParse(id).success) {
      return jsonError(400, "Invalid vocabulary id.");
    }

    const { error } = await auth.supabase
      .from("user_vocabulary")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id);

    if (error) return jsonError(400, "Unable to delete vocabulary item.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError("vocabulary/[id]/DELETE", err);
  }
}
