import { NextResponse } from "next/server";
import { z } from "zod";
import { SkypediaSqliteProvider } from "@/lib/dictionary/sqlite-provider";
import { checkRateLimit, getClientKey } from "@/lib/security/rate-limit";
import {
  rateLimitError,
  serverError,
  validationError,
} from "@/lib/security/errors";

const lookupQuerySchema = z.object({
  q: z.string().trim().min(1, "Query word is required.").max(120),
});

/**
 * Primary Memora English–Vietnamese dictionary lookup endpoint.
 * Serves normalized records from the imported read-only Skypedia SQLite DB.
 * Rate-limited to protect server resources; never fabricates missing entries.
 */
export async function GET(request: Request) {
  const rl = checkRateLimit(
    getClientKey(request, "dictionary:lookup"),
    60,
    60_000
  );
  if (!rl.allowed) return rateLimitError(rl.resetAt);

  try {
    const params = new URL(request.url).searchParams;
    const parsed = lookupQuerySchema.safeParse({
      q: params.get("q") ?? "",
    });
    if (!parsed.success) return validationError(parsed.error);

    const provider = new SkypediaSqliteProvider();
    if (!provider.isAvailable()) {
      return NextResponse.json(
        {
          query: parsed.data.q,
          providers: [
            {
              provider: "skypedia",
              status: "not_configured",
              entries: [],
              message:
                "Skypedia SQLite database file is not available on this server.",
            },
          ],
        },
        { status: 200 }
      );
    }

    const details = await provider.getWordDetails(parsed.data.q);
    if (!details) {
      const suggestions = await provider.getSpellingSuggestions(
        parsed.data.q,
        5
      );
      return NextResponse.json(
        {
          query: parsed.data.q,
          providers: [
            {
              provider: "skypedia",
              status: "not_found",
              entries: [],
              suggestions,
            },
          ],
        },
        {
          headers: {
            "Cache-Control": "public, max-age=120",
          },
        }
      );
    }

    return NextResponse.json(
      {
        query: parsed.data.q,
        providers: [
          {
            provider: "skypedia",
            status: "ok",
            entries: [details],
          },
        ],
      },
      {
        headers: {
          "Cache-Control": "public, max-age=600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    return serverError("dictionary/lookup/GET", err);
  }
}
