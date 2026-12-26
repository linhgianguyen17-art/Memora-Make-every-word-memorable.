import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import { createCollectionSchema } from "@/lib/validation/schemas";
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
      .from("collections")
      .select("id, name, description, created_at, updated_at, collection_words(count)")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false });

    if (error) return jsonError(400, "Unable to fetch collections.");
    return NextResponse.json({ collections: data ?? [] });
  } catch (err) {
    return serverError("collections/GET", err);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if (auth.response) return auth.response;

    const body = await request.json().catch(() => null);
    const parsed = createCollectionSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const { data, error } = await auth.supabase
      .from("collections")
      .insert({
        user_id: auth.user.id,
        name: parsed.data.name,
        description: parsed.data.description,
      })
      .select("id, name, description, created_at, updated_at")
      .single();

    if (error) {
      return jsonError(409, "A collection with that name already exists.");
    }

    return NextResponse.json({ collection: data }, { status: 201 });
  } catch (err) {
    return serverError("collections/POST", err);
  }
}
