"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { INITIAL_COLLECTIONS, INITIAL_VOCABULARY } from "@/data/mock";
import type {
  CollectionItem,
  ReviewRating,
  UserPreferences,
  VocabularyStatus,
  VocabularyWord,
} from "@/types/memora";

interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface MemoraContextValue {
  words: VocabularyWord[];
  collections: CollectionItem[];
  recentSearches: string[];
  preferences: UserPreferences;
  reviewedToday: number;
  dailyGoal: number;
  dueCount: number;
  addWord: (word: Omit<VocabularyWord, "id">) => void;
  updateWord: (id: string, patch: Partial<VocabularyWord>) => void;
  deleteWord: (id: string) => void;
  addCollection: (name: string, description: string) => void;
  deleteCollection: (id: string) => void;
  addRecentSearch: (term: string) => void;
  removeRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  recordReview: (wordId: string, rating: ReviewRating) => void;
  toast: (text: string, tone?: "success" | "error" | "info") => void;
}

const MemoraContext = React.createContext<MemoraContextValue | null>(null);

const RATING_NEXT_MAP: Record<
  ReviewRating,
  { status: VocabularyStatus; nextReview: string; isDue: boolean }
> = {
  again: { status: "learning", nextReview: "< 10m", isDue: true },
  hard: { status: "learning", nextReview: "1d", isDue: false },
  good: { status: "review", nextReview: "3d", isDue: false },
  easy: { status: "mastered", nextReview: "7d", isDue: false },
};

export function MemoraProvider({ children }: { children: React.ReactNode }) {
  const [words, setWords] = React.useState<VocabularyWord[]>(INITIAL_VOCABULARY);
  const [collections, setCollections] =
    React.useState<CollectionItem[]>(INITIAL_COLLECTIONS);
  const [recentSearches, setRecentSearches] = React.useState<string[]>([
    "ephemeral",
    "take into account",
    "ran",
    "ubiquitous",
  ]);
  const [preferences, setPreferences] = React.useState<UserPreferences>({
    dailyGoal: 30,
    preferredAccent: "uk",
    preferredSource: "skypedia",
    showVietnameseByDefault: true,
  });
  const [reviewedToday, setReviewedToday] = React.useState(18);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const toast = React.useCallback(
    (text: string, tone: "success" | "error" | "info" = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addWord = React.useCallback(
    (word: Omit<VocabularyWord, "id">) => {
      const id = `w-${Date.now()}`;
      setWords((prev) => [{ ...word, id }, ...prev]);
      toast(`Saved “${word.word}” to local demo library`);
    },
    [toast]
  );

  const updateWord = React.useCallback(
    (id: string, patch: Partial<VocabularyWord>) => {
      setWords((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      );
      toast("Updated word details");
    },
    [toast]
  );

  const deleteWord = React.useCallback(
    (id: string) => {
      setWords((prev) => prev.filter((item) => item.id !== id));
      toast("Removed word from demo library", "info");
    },
    [toast]
  );

  const addCollection = React.useCallback(
    (name: string, description: string) => {
      const id =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || `col-${Date.now()}`;
      setCollections((prev) => [...prev, { id, name, description }]);
      toast(`Created collection “${name}”`);
    },
    [toast]
  );

  const deleteCollection = React.useCallback(
    (id: string) => {
      setCollections((prev) => prev.filter((c) => c.id !== id));
      toast("Removed collection", "info");
    },
    [toast]
  );

  const addRecentSearch = React.useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        8
      )
    );
  }, []);

  const removeRecentSearch = React.useCallback((term: string) => {
    setRecentSearches((prev) => prev.filter((t) => t !== term));
  }, []);

  const clearRecentSearches = React.useCallback(() => {
    setRecentSearches([]);
  }, []);

  const updatePreferences = React.useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...patch }));
      toast("Preferences updated (demo session)");
    },
    [toast]
  );

  const recordReview = React.useCallback(
    (wordId: string, rating: ReviewRating) => {
      const outcome = RATING_NEXT_MAP[rating];
      setWords((prev) =>
        prev.map((w) => (w.id === wordId ? { ...w, ...outcome } : w))
      );
      setReviewedToday((c) => c + 1);
      toast(`Rated as ${rating[0]?.toUpperCase()}${rating.slice(1)}`);
    },
    [toast]
  );

  const dueCount = React.useMemo(
    () => words.filter((w) => w.isDue).length,
    [words]
  );

  return (
    <MemoraContext.Provider
      value={{
        words,
        collections,
        recentSearches,
        preferences,
        reviewedToday,
        dailyGoal: preferences.dailyGoal,
        dueCount,
        addWord,
        updateWord,
        deleteWord,
        addCollection,
        deleteCollection,
        addRecentSearch,
        removeRecentSearch,
        clearRecentSearches,
        updatePreferences,
        recordReview,
        toast,
      }}
    >
      {children}
      <div
        className="fixed right-4 bottom-20 z-50 flex flex-col gap-2 md:right-6 md:bottom-6"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2.5 rounded-[9px] border border-border bg-elevated px-3.5 py-2.5 text-[13px] font-medium text-foreground shadow-md"
          >
            {item.tone === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-danger" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-secondary" />
            )}
            <span>{item.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="ml-1 text-muted hover:text-foreground"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </MemoraContext.Provider>
  );
}

export function useMemora(): MemoraContextValue {
  const ctx = React.useContext(MemoraContext);
  if (!ctx) {
    throw new Error("useMemora must be used inside MemoraProvider");
  }
  return ctx;
}
