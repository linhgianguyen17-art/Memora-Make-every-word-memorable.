"use client";

import * as React from "react";
import { BookmarkCheck, BookmarkPlus, Search, Volume2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { MOCK_DICTIONARY } from "@/data/mock";
import { useMemora } from "@/components/providers/memora-provider";
import type { DictionaryEntry } from "@/types/memora";

export default function DictionaryPage() {
  const { words, collections, addWord, toast } = useMemora();
  const [query, setQuery] = React.useState("ephemeral");
  const [isLoading, setIsLoading] = React.useState(false);
  const [entry, setEntry] = React.useState<DictionaryEntry | null>(
    MOCK_DICTIONARY[0] ?? null
  );
  const [notFoundTerm, setNotFoundTerm] = React.useState<string | null>(null);

  const performLookup = React.useCallback((raw: string) => {
    const term = raw.trim().toLowerCase();
    setQuery(raw);
    if (!term) {
      setEntry(null);
      setNotFoundTerm(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setNotFoundTerm(null);
    window.setTimeout(() => {
      const found =
        MOCK_DICTIONARY.find((item) => item.word.toLowerCase() === term) ?? null;
      setEntry(found);
      setNotFoundTerm(found ? null : term);
      setIsLoading(false);
    }, 180);
  }, []);

  const alreadySaved = entry
    ? words.some((w) => w.word.toLowerCase() === entry.word.toLowerCase())
    : false;

  const handleSave = () => {
    if (!entry || alreadySaved) return;
    addWord({
      word: entry.word,
      phonetic: entry.phonetic,
      partOfSpeech: entry.partOfSpeech,
      meaning: entry.definitions[0] ?? "",
      example: entry.example,
      note: "",
      collectionId: collections[0]?.id ?? "academic",
      tags: [entry.partOfSpeech],
      status: "new",
      nextReview: "Today",
      isDue: true,
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-[28px] font-bold leading-tight">
          Dictionary
        </h1>
        <p className="mt-1 text-sm text-muted">
          Instant English lookup with phonetics, examples, and one-click saving.
        </p>
      </header>

      <div className="max-w-2xl space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLookup(query);
          }}
          className="relative flex items-center"
        >
          <Search className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-muted" />
          <Input
            aria-label="Search English dictionary"
            placeholder="Search a demo word (e.g., ephemeral, pragmatic, laconic)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 rounded-[10px] pl-10 pr-24 text-[15px]"
          />
          <Button
            type="submit"
            size="sm"
            className="absolute right-1.5"
          >
            Look up
          </Button>
        </form>

        <div className="flex flex-wrap gap-2">
          {MOCK_DICTIONARY.map((item) => {
            const active = entry?.word === item.word && !notFoundTerm;
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => performLookup(item.word)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-transparent bg-primary-soft font-semibold text-primary"
                    : "border-border bg-surface text-muted hover:text-foreground"
                }`}
              >
                {item.word}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-3xl">
        {isLoading ? (
          <Card className="space-y-4">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </Card>
        ) : notFoundTerm ? (
          <ErrorState
            title={`No entry found for “${notFoundTerm}”`}
            description="Demo dictionary only includes a small local sample. Try one of the suggested words above."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => performLookup("ephemeral")}
              >
                Try “ephemeral”
              </Button>
            }
          />
        ) : entry ? (
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-3xl font-bold tracking-[-0.025em]">
                    {entry.word}
                  </h2>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Listen to pronunciation for ${entry.word}`}
                    onClick={() =>
                      toast(`Audio playback for “${entry.word}” (preview only)`, "info")
                    }
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-1.5 flex items-center gap-2.5 text-sm text-muted">
                  <span>{entry.phonetic}</span>
                  <span>·</span>
                  <Badge variant="learning">{entry.partOfSpeech}</Badge>
                </div>
              </div>

              <Button
                variant={alreadySaved ? "secondary" : "primary"}
                disabled={alreadySaved}
                onClick={handleSave}
              >
                {alreadySaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" />
                    Save to Memora
                  </>
                )}
              </Button>
            </div>

            <div className="mt-6 max-w-[62ch] space-y-5">
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-[0.04em] text-muted">
                  Definitions
                </div>
                <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">
                  {entry.definitions.map((def, i) => (
                    <li key={i}>{def}</li>
                  ))}
                </ol>
              </div>

              <blockquote className="border-l-2 border-primary pl-4 text-sm italic text-muted">
                “{entry.example}”
              </blockquote>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted">Synonyms:</span>
                {entry.synonyms.map((syn) => (
                  <span
                    key={syn}
                    className="rounded-[6px] border border-border px-2.5 py-0.5 text-xs text-muted"
                  >
                    {syn}
                  </span>
                ))}
              </div>

              {entry.antonyms && entry.antonyms.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-muted">Antonyms:</span>
                  {entry.antonyms.map((ant) => (
                    <span
                      key={ant}
                      className="rounded-[6px] border border-border px-2.5 py-0.5 text-xs text-muted"
                    >
                      {ant}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </Card>
        ) : (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="Look up an English word"
            description="Enter a word above or pick one of the demo suggestions to preview its definition, phonetics, and example."
          />
        )}
      </div>
    </div>
  );
}
