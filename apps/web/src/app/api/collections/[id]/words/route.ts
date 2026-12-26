import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { collectionWordSchema, uuidSchema } from "@/lib/validation/schemas";
import {
  jsonError,
  serverError,
  validationError,
} from "@/lib/security/errors";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { id: collectionId } = await context.params;
    if (!uuidSchema.safeParse(collectionId).success) {
      return jsonError(400, "Invalid collection id.");
    }

    const body = await request.json().catch(() => null);
    const parsed = collectionWordSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { error } = await auth.supabase.from("collection_words").insert({
      collection_id: collectionId,
      user_vocabulary_id: parsed.data.userVocabularyId,
    });

    if (error) {
      return jsonError(400, "Unable to add word to collection.");
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return serverError("collections/[id]/words/POST", err);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const { id: collectionId } = await context.params;
    const userVocabularyId = new URL(request.url).searchParams.get(
      "userVocabularyId"
    );

    if (
      !uuidSchema.safeParse(collectionId).success ||
      !uuidSchema.safeParse(userVocabularyId).success
    ) {
      return jsonError(400, "Valid collection and word ids are required.");
    }

    const { error } = await auth.supabase
      .from("collection_words")
      .delete()
      .eq("collection_id", collectionId)
      .eq("user_vocabulary_id", userVocabularyId);

    if (error) {
      return jsonError(400, "Unable to remove word from collection.");
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError("collections/[id]/words/DELETE", err);
  }
}
