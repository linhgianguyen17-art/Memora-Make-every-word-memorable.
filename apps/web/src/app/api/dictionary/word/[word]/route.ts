import { NextResponse } from "next/server";
import { SkypediaSqliteProvider } from "@/lib/dictionary/sqlite-provider";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import { jsonError, rateLimitError, serverError } from "@/lib/security/errors";

interface RouteContext {
  params: Promise<{ word: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const rl = checkRateLimit(
    getClientKey(request, "dictionary:word"),
    60,
    60_000
  );
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const { word } = await context.params;
    const decoded = decodeURIComponent(word).trim();
    if (!decoded || decoded.length > 120) {
      return jsonError(400, "Valid word parameter is required.");
    }

    const provider = new SkypediaSqliteProvider();
    if (!provider.isAvailable()) {
      return jsonError(
        503,
        "Skypedia dictionary database is not available on this server."
      );
    }

    const details = await provider.getWordDetails(decoded);
    if (!details) {
      const suggestions = await provider.getSpellingSuggestions(decoded, 5);
      return NextResponse.json(
        {
          error: "Word not found.",
          query: decoded,
          suggestions,
          source: provider.getProviderMetadata(),
        },
        { status: 404 }
      );
    }

    return NextResponse.json(details, {
      headers: {
        "Cache-Control": "public, max-age=600, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    return serverError("dictionary/word/[word]/GET", err);
  }
}
