"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Layers,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SourceBadge } from "@/components/dictionary/source-badge";
import { useTheme } from "@/components/providers/theme-provider";

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-5 py-3.5">
          <Link href="/landing" className="flex items-center gap-2.5">
            <BrandMark />
            <div>
              <div className="font-display text-[17px] font-bold leading-none">
                Memora
              </div>
              <div className="mt-0.5 text-[10.5px] text-muted">
                Remember more.
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
            <Link href="/dictionary" className="hover:text-foreground">
              Dictionary
            </Link>
            <Link href="/vocabulary" className="hover:text-foreground">
              Vocabulary
            </Link>
            <Link href="/review" className="hover:text-foreground">
              Review
            </Link>
            <Link href="/statistics" className="hover:text-foreground">
              Statistics
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-border bg-surface text-foreground hover:border-primary"
            >
              {theme === "dark" ? (
                <Moon className="h-4 w-4 text-primary" />
              ) : (
                <Sun className="h-4 w-4 text-primary" />
              )}
            </button>
            <Link href="/auth">
              <Button variant="outline" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/">
              <Button variant="primary" size="sm">
                Open App
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-[1120px] px-5 pb-16 pt-16 sm:pt-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
              <span>English–Vietnamese Learning Platform</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
              Remember more.
              <br />
              <span className="text-primary">Learn better. Every day.</span>
            </h1>

            <p className="max-w-[54ch] text-base leading-relaxed text-muted">
              Look up English words and phrases with sense-by-sense Vietnamese
              translations, clear source attribution, personal vocabulary
              collections, and calm spaced repetition built for lasting recall.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/dictionary">
                <Button variant="primary" size="lg">
                  Explore Dictionary
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth">
                <Button variant="outline" size="lg">
                  Create free account
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-muted">
              <span>Initial open-source dictionary data:</span>
              <SourceBadge source="skypedia" />
            </div>
          </div>

          {/* Editorial Preview Card */}
          <Card className="space-y-4 rounded-[16px] p-6 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-2xl font-bold">ephemeral</div>
                <div className="mt-1 text-xs text-muted">
                  UK /ɪˈfem.ər.əl/ · US /ɪˈfem.ɚ.əl/
                </div>
              </div>
              <SourceBadge source="skypedia" compact />
            </div>
            <p className="text-sm font-medium">
              Existing or remaining effective for only a very brief period of time.
            </p>
            <div className="rounded-[8px] border border-secondary/25 bg-secondary-soft/45 px-3 py-2 text-sm">
              <span className="mr-1.5 text-[11px] font-semibold uppercase text-secondary">
                VI
              </span>
              phù du, chóng tàn, tồn tại trong thời gian rất ngắn
            </div>
            <blockquote className="border-l-2 border-primary pl-3 text-xs italic text-muted">
              “The morning mist over the valley was ephemeral.”
            </blockquote>
            <div className="border-t border-border pt-3 text-[11px] text-muted">
              Illustrative demo sample — licensed under CC BY-SA 4.0 (Skypedia).
            </div>
          </Card>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="border-t border-border bg-surface/50 py-16">
        <div className="mx-auto max-w-[1120px] px-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Card className="space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-info-soft text-info">
                <Search className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-semibold">
                Sense-by-sense bilingual lookup
              </h2>
              <p className="text-sm text-muted">
                Every English definition keeps its exact Vietnamese meaning,
                register, CEFR tag, and source attribution separate.
              </p>
            </Card>
            <Card className="space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary-soft text-primary">
                <BookOpen className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-semibold">
                Personal library &amp; notes
              </h2>
              <p className="text-sm text-muted">
                Save whole words or a single specific sense into focused
                collections with your own context notes and tags.
              </p>
            </Card>
            <Card className="space-y-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-secondary-soft text-secondary">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-semibold">
                Calm spaced repetition
              </h2>
              <p className="text-sm text-muted">
                Keyboard-friendly SM-2 flashcard reviews and honest retention
                statistics without loud gamification.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted">
        Memora — Remember more. Warm Study Design System (Demo frontend).
      </footer>
    </div>
  );
}
