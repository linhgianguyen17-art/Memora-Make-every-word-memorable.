"use client";

import * as React from "react";
import { Clock, Info, Search, Sparkles, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { SourceBadge } from "@/components/dictionary/source-badge";
import { AttributionCard } from "@/components/dictionary/attribution-card";
import { WordDetailView } from "@/components/dictionary/word-detail-view";
import {
  MOCK_DICTIONARY,
  findDictionaryEntry,
  getSearchSuggestions,
  getSpellingSuggestions,
} from "@/data/mock";
import { searchDictionaryApi } from "@/lib/dictionary/client";
import { useMemora } from "@/components/providers/memora-provider";
import type { DictionaryEntry } from "@/types/memora";

export default function DictionaryPage() {
  const {
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  } = useMemora();

  const [query, setQuery] = React.useState("ephemeral");
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<{
    entry: DictionaryEntry | null;
    matchedAlias: string | null;
  }>({ entry: MOCK_DICTIONARY[0] ?? null, matchedAlias: null });
  const [searchedTerm, setSearchedTerm] = React.useState<string>("ephemeral");
  const [apiNotice, setApiNotice] = React.useState<string | null>(
    "Live Skypedia dictionary API is not connected yet. Showing clearly labeled illustrative mock data."
  );
  const [apiError, setApiError] = React.useState<string | null>(null);

  const suggestions = React.useMemo(
    () => getSearchSuggestions(query),
    [query]
  );

  const spellingSuggestions = React.useMemo(
    () =>
      !result.entry && searchedTerm
        ? getSpellingSuggestions(searchedTerm)
        : [],
    [result.entry, searchedTerm]
  );

  const performLookup = React.useCallback(
    async (raw: string) => {
      const clean = raw.trim();
      setQuery(raw);
      setShowSuggestions(false);
      setApiError(null);

      if (!clean) {
        setSearchedTerm("");
        setResult({ entry: null, matchedAlias: null });
        setApiNotice(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setSearchedTerm(clean);
      addRecentSearch(clean);

      const apiResult = await searchDictionaryApi(clean);
      if (apiResult.status === "error") {
        setApiError(apiResult.message ?? "Unable to complete dictionary lookup.");
        setResult({ entry: null, matchedAlias: null });
        setApiNotice(null);
      } else if (apiResult.isMockFallback) {
        setApiNotice(
          apiResult.message ??
            "Live Skypedia dictionary API is not connected yet. Showing illustrative mock data."
        );
        setResult(findDictionaryEntry(clean));
      } else {
        setApiNotice(null);
        setResult(findDictionaryEntry(clean));
      }

      setIsLoading(false);
    },
    [addRecentSearch]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight">
            English–Vietnamese Dictionary
          </h1>
          <p className="mt-1 text-sm text-muted">
            Case-insensitive lookup for English words, phrases, and inflected
            forms powered by the{" "}
            <strong className="font-medium text-foreground">Skypedia</strong>{" "}
            open dictionary dataset (demo mock preview).
          </p>
        </div>
        <SourceBadge source="skypedia" />
      </header>

      {/* Search Bar with Live Suggestions */}
      <div className="max-w-3xl space-y-3">
        <div className="relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              performLookup(query);
            }}
            className="relative flex items-center"
          >
            <Search className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-muted" />
            <Input
              aria-label="Search English words, phrases, or inflected forms"
              placeholder="Search words, phrases, or forms (e.g., ephemeral, ran, take into account)..."
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              className="h-12 rounded-[10px] pl-10 pr-28 text-[15px]"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setShowSuggestions(true);
                }}
                className="absolute right-20 cursor-pointer rounded p-1 text-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <Button type="submit" size="sm" className="absolute right-1.5">
              Look up
            </Button>
          </form>

          {showSuggestions && suggestions.length > 0 ? (
            <div
              role="listbox"
              aria-label="Search suggestions"
              className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-[10px] border border-border bg-elevated shadow-md"
            >
              {suggestions.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => performLookup(item.word)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-hover"
                >
                  <div className="min-w-0">
                    <span className="font-display text-sm font-semibold">
                      {item.word}
                    </span>
                    {item.isPhrase ? (
                      <span className="ml-2 text-[11px] text-muted">phrase</span>
                    ) : null}
                    <div className="truncate text-xs text-muted">
                      {item.senses[0]?.vietnameseMeaning}
                    </div>
                  </div>
                  <SourceBadge source={item.source} compact />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
              <Clock className="h-3.5 w-3.5" />
              Recent:
            </span>
            {recentSearches.map((term) => (
              <span
                key={term}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => performLookup(term)}
                  className="cursor-pointer font-medium text-foreground hover:text-primary"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${term} from recent searches`}
                  onClick={() => removeRecentSearch(term)}
                  className="cursor-pointer text-muted hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted hover:text-danger"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>
        ) : null}

        {/* Quick Examples */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[11px] text-muted">Try demo lookup:</span>
          {["ephemeral", "run", "ran", "take into account", "ephemral"].map(
            (ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => performLookup(ex)}
                className="cursor-pointer rounded-[6px] border border-dashed border-border px-2 py-0.5 text-[11px] text-muted hover:border-primary hover:text-primary"
              >
                {ex}
              </button>
            )
          )}
        </div>
      </div>

      {/* Results Area */}
      <div className="max-w-4xl space-y-4">
        {apiNotice && !apiError ? (
          <div className="flex items-start gap-2 rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>{apiNotice}</span>
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-4 rounded-[12px] border border-border bg-surface p-6">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : apiError ? (
          <ErrorState
            title="Dictionary lookup failed"
            description={apiError}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => void performLookup(searchedTerm)}
              >
                Retry
              </Button>
            }
          />
        ) : result.entry ? (
          <WordDetailView
            entry={result.entry}
            matchedAlias={result.matchedAlias}
            showOpenFullPage
          />
        ) : searchedTerm ? (
          <div className="space-y-4">
            <ErrorState
              title={`No entry found for “${searchedTerm}”`}
              description="This frontend preview uses a small illustrative sample dataset. Check spelling or try one of the suggestions below."
            />
            {spellingSuggestions.length > 0 ? (
              <div className="rounded-[12px] border border-border bg-surface p-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  Did you mean:
                </div>
                <div className="flex flex-wrap gap-2">
                  {spellingSuggestions.map((s) => (
                    <Button
                      key={s.slug}
                      variant="outline"
                      size="sm"
                      onClick={() => performLookup(s.word)}
                    >
                      {s.word}
                    </Button>
                  ))}
                </div>
              </div>
            ) : null}
            <AttributionCard />
          </div>
        ) : (
          <div className="space-y-4">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="Search the Skypedia dictionary"
              description="Enter an English word, phrase, or inflected form to view Vietnamese meanings, IPA, and example sentences."
            />
            <AttributionCard />
          </div>
        )}
      </div>
    </div>
  );
}
