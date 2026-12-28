import { NextResponse } from "next/server";
import { z } from "zod";
import { SkypediaSqliteProvider } from "@/lib/dictionary/sqlite-provider";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  jsonError,
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";

const searchSchema = z.object({
  q: z.string().trim().min(1, "Query is required.").max(120),
  limit: z.coerce.number().int().min(1).max(30).optional().default(15),
});

export async function GET(request: Request) {
  const rl = checkRateLimit(
    getClientKey(request, "dictionary:search"),
    60,
    60_000
  );
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const params = new URL(request.url).searchParams;
    const parsed = searchSchema.safeParse({
      q: params.get("q") ?? "",
      limit: params.get("limit") ?? undefined,
    });
    if (!parsed.success) return validationError(parsed.error);

    const provider = new SkypediaSqliteProvider();
    if (!provider.isAvailable()) {
      return jsonError(
        503,
        "Skypedia dictionary database is not available on this server."
      );
    }

    const results = await provider.searchWord(parsed.data.q, parsed.data.limit);
    return NextResponse.json(
      {
        query: parsed.data.q,
        source: provider.getProviderMetadata(),
        results,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (err) {
    return serverError("dictionary/search/GET", err);
  }
}
