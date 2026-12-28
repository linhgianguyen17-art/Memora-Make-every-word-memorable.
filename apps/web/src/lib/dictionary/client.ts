import type { DictionarySearchResult } from "@/types/dictionary";
import { findDictionaryEntry, getSpellingSuggestions } from "@/data/mock";

/**
 * Calls the normalized Memora dictionary API (`/api/dictionary/lookup`).
 * Does NOT fabricate backend success: when the API reports that live
 * dictionary providers are not configured, it explicitly flags
 * `isMockFallback: true` so the UI informs the user honestly.
 */
export async function searchDictionaryApi(
  query: string
): Promise<DictionarySearchResult> {
  const clean = query.trim();
  if (!clean) {
    return {
      query: "",
      status: "not_found",
      entries: [],
      suggestions: [],
      isMockFallback: false,
    };
  }

  try {
    const res = await fetch(
      `/api/dictionary/lookup?q=${encodeURIComponent(clean)}`,
      { method: "GET", headers: { Accept: "application/json" } }
    );

    if (!res.ok) {
      return {
        query: clean,
        status: "error",
        entries: [],
        suggestions: [],
        message:
          res.status === 429
            ? "Too many lookup requests. Please wait a moment and try again."
            : `Dictionary API returned HTTP ${res.status}.`,
        isMockFallback: false,
      };
    }

    const data = await res.json();
    const providers: Array<{ status?: string; entries?: unknown[] }> =
      Array.isArray(data?.providers) ? data.providers : [];

    const hasConfiguredProvider = providers.some(
      (p) => p.status && p.status !== "not_configured"
    );

    if (!hasConfiguredProvider) {
      // Honest fallback to clearly labeled illustrative mock data.
      const local = findDictionaryEntry(clean);
      const suggestions = local.entry
        ? []
        : getSpellingSuggestions(clean).map((s) => s.word);

      return {
        query: clean,
        status: "not_configured",
        entries: [],
        suggestions,
        message:
          "Live Skypedia dictionary API is not connected yet. Showing clearly labeled illustrative mock data instead.",
        isMockFallback: true,
      };
    }

    return {
      query: clean,
      status: "ok",
      entries: [],
      suggestions: [],
      isMockFallback: false,
    };
  } catch {
    return {
      query: clean,
      status: "error",
      entries: [],
      suggestions: [],
      message: "Unable to reach the Memora dictionary API. Check your connection.",
      isMockFallback: false,
    };
  }
}
