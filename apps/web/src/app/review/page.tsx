"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, Volume2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/feedback";
import { SourceBadge } from "@/components/dictionary/source-badge";
import { useMemora } from "@/components/providers/memora-provider";
import { speakWord } from "@/lib/audio/speech";
import type { ReviewRating } from "@/types/memora";

const RATINGS: {
  key: ReviewRating;
  label: string;
  shortcut: string;
  interval: string;
  hoverClass: string;
}[] = [
  {
    key: "again",
    label: "Again",
    shortcut: "1",
    interval: "< 10m",
    hoverClass: "hover:border-danger hover:bg-danger-soft",
  },
  {
    key: "hard",
    label: "Hard",
    shortcut: "2",
    interval: "1d",
    hoverClass: "hover:border-warning hover:bg-warning-soft",
  },
  {
    key: "good",
    label: "Good",
    shortcut: "3",
    interval: "3d",
    hoverClass: "hover:border-secondary hover:bg-secondary-soft",
  },
  {
    key: "easy",
    label: "Easy",
    shortcut: "4",
    interval: "7d",
    hoverClass: "hover:border-info hover:bg-info-soft",
  },
];

export default function ReviewPage() {
  const { words, recordReview, toast } = useMemora();
  const [sessionWords, setSessionWords] = React.useState(() => {
    const due = words.filter((w) => w.isDue);
    return due.length > 0 ? due : words.slice(0, 4);
  });
  const [index, setIndex] = React.useState(0);
  const [revealed, setRevealed] = React.useState(false);

  const current = sessionWords[index] ?? null;
  const complete = index >= sessionWords.length;
  const progressPct =
    sessionWords.length === 0
      ? 100
      : Math.round((Math.min(index, sessionWords.length) / sessionWords.length) * 100);

  const handleRate = React.useCallback(
    (rating: ReviewRating) => {
      if (!current) return;
      recordReview(current.id, rating);
      setRevealed(false);
      setIndex((i) => i + 1);
    },
    [current, recordReview]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        complete
      ) {
        return;
      }
      if (e.code === "Space" && !revealed) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        const keyMap: Record<string, ReviewRating> = {
          "1": "again",
          "2": "hard",
          "3": "good",
          "4": "easy",
        };
        const rating = keyMap[e.key];
        if (rating) handleRate(rating);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [revealed, complete, handleRate]);

  const restartSession = () => {
    setSessionWords(words.slice(0, Math.min(4, words.length)));
    setIndex(0);
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-[640px] space-y-5">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-muted">
          <span>Daily Review Session</span>
          <span className="tabular-nums font-semibold text-foreground">
            {Math.min(index + (complete ? 0 : 1), sessionWords.length)} /{" "}
            {sessionWords.length}
          </span>
        </div>
        <Progress value={progressPct} />
      </header>

      {complete || !current ? (
        <Card className="flex flex-col items-center py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary-soft text-secondary">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold">Session complete</h1>
          <p className="mt-2 max-w-sm text-sm text-muted">
            You finished reviewing all {sessionWords.length} cards in this demo
            queue. Ratings are kept in local session state only.
          </p>
          <Button variant="primary" className="mt-6" onClick={restartSession}>
            <RotateCcw className="h-4 w-4" />
            Practice again
          </Button>
        </Card>
      ) : (
        <>
          <Card className="flex min-h-[370px] flex-col justify-center rounded-[16px] px-6 py-10 text-center sm:px-9">
            <div className="flex justify-center">
              <Badge variant={current.status}>{current.partOfSpeech}</Badge>
            </div>
            <h1 className="font-display mt-3 text-[36px] font-bold leading-tight tracking-[-0.03em] sm:text-[42px]">
              {current.word}
            </h1>
            <div className="mt-1 text-sm text-muted">{current.phonetic}</div>

            <div className="mt-4 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const result = speakWord(current.word, "en-GB");
                  toast(
                    result.spoken
                      ? `Playing UK browser speech preview for “${current.word}”`
                      : (result.reason ?? "Audio preview unavailable"),
                    "info"
                  );
                }}
              >
                <Volume2 className="h-4 w-4" />
                Listen
              </Button>
            </div>

            {!revealed ? (
              <div className="mt-8">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setRevealed(true)}
                >
                  Show answer
                  <kbd className="rounded-[5px] bg-white/20 px-1.5 py-0.5 font-mono text-[11px] font-normal">
                    Space
                  </kbd>
                </Button>
              </div>
            ) : (
              <div className="mt-7 border-t border-border pt-6 text-left">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {current.dictionarySource ? (
                    <SourceBadge source={current.dictionarySource} />
                  ) : null}
                  <span className="text-xs capitalize text-muted">
                    {current.partOfSpeech}
                  </span>
                </div>
                <div className="text-[15.5px] font-medium leading-relaxed">
                  {current.meaning}
                </div>
                {current.vietnameseMeaning ? (
                  <div className="mt-2.5 rounded-[8px] border border-secondary/25 bg-secondary-soft/45 px-3 py-2 text-sm">
                    <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                      VI
                    </span>
                    <span className="font-medium text-foreground">
                      {current.vietnameseMeaning}
                    </span>
                  </div>
                ) : null}
                {current.example ? (
                  <blockquote className="mt-3 border-l-2 border-primary pl-3.5 text-sm italic text-muted">
                    “{current.example}”
                  </blockquote>
                ) : null}
                {current.note ? (
                  <p className="mt-3 text-xs text-muted">
                    <strong className="text-foreground">Personal note:</strong>{" "}
                    {current.note}
                  </p>
                ) : null}

                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {RATINGS.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => handleRate(r.key)}
                      className={`cursor-pointer rounded-[10px] border border-border bg-surface px-3 py-2.5 text-left transition-colors ${r.hoverClass}`}
                    >
                      <div className="flex items-center justify-between text-[13.5px] font-semibold">
                        <span>{r.label}</span>
                        <kbd className="rounded-[4px] border border-border bg-background px-1.5 font-mono text-[10.5px] text-muted">
                          {r.shortcut}
                        </kbd>
                      </div>
                      <div className="tabular-nums mt-0.5 text-xs text-muted">
                        {r.interval}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <p className="text-center text-xs text-muted">
            Keyboard:{" "}
            <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
              Space
            </kbd>{" "}
            to reveal ·{" "}
            <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
              1
            </kbd>
            –
            <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
              4
            </kbd>{" "}
            to rate
          </p>
        </>
      )}
    </div>
  );
}
