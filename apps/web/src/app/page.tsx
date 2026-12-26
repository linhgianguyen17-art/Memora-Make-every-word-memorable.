"use client";

import Link from "next/link";
import { ArrowRight, Flame, Layers, Sparkles, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/feedback";
import { useMemora } from "@/components/providers/memora-provider";
import { WEEKLY_REVIEWS } from "@/data/mock";

const STATUS_LABEL = {
  new: "New",
  learning: "Learning",
  review: "Review",
  mastered: "Mastered",
} as const;

export default function DashboardPage() {
  const { words, dueCount, reviewedToday, dailyGoal } = useMemora();
  const goalPercent = Math.min(100, Math.round((reviewedToday / dailyGoal) * 100));
  const maxWeekly = Math.max(...WEEKLY_REVIEWS.map((d) => d.count));
  const recentWords = words.slice(0, 4);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight">
            Good evening, Alex
          </h1>
          <p className="mt-1 text-sm text-muted">
            You have{" "}
            <strong className="font-semibold text-foreground">{dueCount} words</strong>{" "}
            ready for review today. Learn better. Every day.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/dictionary">
            <Button variant="outline">Look up word</Button>
          </Link>
          <Link href="/review">
            <Button variant="primary">
              Start review
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Due Today</span>
            <Layers className="h-4 w-4" />
          </div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            {dueCount}
          </div>
          <div className="mt-1.5 text-xs text-muted">
            ~{Math.max(1, Math.ceil(dueCount * 0.5))} min estimated
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Saved Words</span>
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            {words.length}
          </div>
          <div className="mt-1.5 text-xs font-medium text-secondary">
            Demo library sample
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Retention Rate</span>
            <Target className="h-4 w-4" />
          </div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            91%
          </div>
          <div className="mt-1.5 text-xs font-medium text-secondary">
            +2.4% vs last week
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Daily Streak</span>
            <Flame className="h-4 w-4" />
          </div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            18d
          </div>
          <div className="mt-1.5 text-xs text-muted">Best: 32 days</div>
        </Card>
      </section>

      {/* Main Split */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">Daily goal</h2>
              <p className="mt-0.5 text-xs text-muted">
                {reviewedToday} of {dailyGoal} reviews completed today
              </p>
            </div>
            <Badge variant="mastered" className="tabular-nums">
              {goalPercent}%
            </Badge>
          </div>
          <Progress value={goalPercent} className="mt-3" />

          <div className="mt-7 mb-3 flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold">Weekly reviews</h3>
            <span className="text-xs text-muted">Last 7 days (mock)</span>
          </div>
          <div
            className="grid h-36 grid-cols-7 items-end gap-2.5 pt-2"
            aria-label="Weekly review bar chart"
          >
            {WEEKLY_REVIEWS.map((item, idx) => {
              const heightPct = Math.round((item.count / maxWeekly) * 100);
              const isToday = idx === WEEKLY_REVIEWS.length - 1;
              return (
                <div key={item.day} className="flex h-full flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className={`w-full rounded-[6px] transition-all duration-300 ${
                        isToday ? "bg-primary" : "bg-secondary/85"
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${item.day}: ${item.count} reviews`}
                    />
                  </div>
                  <span className="text-[11px] text-muted">{item.day}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recently saved</h2>
            <Link href="/vocabulary">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentWords.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-semibold">
                    {item.word}
                  </div>
                  <div className="truncate text-xs text-muted">{item.meaning}</div>
                </div>
                <Badge variant={item.status}>{STATUS_LABEL[item.status]}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
