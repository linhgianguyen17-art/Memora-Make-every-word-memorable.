"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMemora } from "@/components/providers/memora-provider";
import { HEATMAP_PATTERN, RETENTION_30D, RETENTION_7D } from "@/data/mock";

const HEAT_VAR: Record<number, string> = {
  0: "var(--memora-heat-0)",
  1: "var(--memora-heat-1)",
  2: "var(--memora-heat-2)",
  3: "var(--memora-heat-3)",
  4: "var(--memora-heat-4)",
};

export default function StatisticsPage() {
  const { words } = useMemora();
  const [range, setRange] = React.useState<"7d" | "30d">("30d");

  const points = range === "30d" ? RETENTION_30D : RETENTION_7D;
  const avgRetention =
    Math.round(
      (points.reduce((sum, p) => sum + p.rate, 0) / points.length) * 10
    ) / 10;

  const counts = {
    mastered: words.filter((w) => w.status === "mastered").length,
    review: words.filter((w) => w.status === "review").length,
    learning: words.filter((w) => w.status === "learning").length,
    new: words.filter((w) => w.status === "new").length,
  };
  const total = Math.max(1, words.length);
  const pct = (n: number) => Math.round((n / total) * 100);

  // Build SVG polyline coordinates for retention chart
  const chartW = 420;
  const chartH = 120;
  const coords = points.map((pt, i) => {
    const x = 36 + (i / Math.max(1, points.length - 1)) * (chartW - 24);
    const y = 20 + ((100 - pt.rate) / 25) * (chartH - 12);
    return { x, y, ...pt };
  });
  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1]?.x.toFixed(1) ?? 0} 142 L${coords[0]?.x.toFixed(1) ?? 0} 142 Z`;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight">
            Statistics
          </h1>
          <p className="mt-1 text-sm text-muted">
            Calm, honest insight into your memory and daily study rhythm (sample data).
          </p>
        </div>
        <div className="flex gap-2">
          {(["30d", "7d"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                range === r
                  ? "border-transparent bg-primary-soft font-semibold text-primary"
                  : "border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {r === "30d" ? "30 days" : "7 days"}
            </button>
          ))}
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="text-xs font-medium text-muted">
            Reviews ({range})
          </div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            {range === "30d" ? 642 : 173}
          </div>
          <div className="mt-1.5 text-xs font-medium text-secondary">
            +18% vs prior period
          </div>
        </Card>
        <Card>
          <div className="text-xs font-medium text-muted">Accuracy</div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            {avgRetention}%
          </div>
          <div className="mt-1.5 text-xs text-muted">Target: 85%–92%</div>
        </Card>
        <Card>
          <div className="text-xs font-medium text-muted">Mastered</div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            {counts.mastered}
          </div>
          <div className="mt-1.5 text-xs text-muted">
            {pct(counts.mastered)}% of sample library
          </div>
        </Card>
        <Card>
          <div className="text-xs font-medium text-muted">Current Streak</div>
          <div className="tabular-nums font-display mt-2 text-[28px] font-bold leading-none">
            18d
          </div>
          <div className="mt-1.5 text-xs text-muted">Consistent daily habit</div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Retention trend
            </h2>
            <Badge variant="mastered" className="tabular-nums">
              {avgRetention}% avg
            </Badge>
          </div>
          <svg
            viewBox="0 0 460 170"
            className="h-44 w-full"
            aria-label="Retention trend line chart"
          >
            <g stroke="var(--memora-border)" strokeDasharray="3 4">
              <line x1="36" y1="24" x2="444" y2="24" />
              <line x1="36" y1="72" x2="444" y2="72" />
              <line x1="36" y1="120" x2="444" y2="120" />
            </g>
            <path d={areaPath} fill="var(--memora-secondary-soft)" opacity="0.7" />
            <path
              d={linePath}
              fill="none"
              stroke="var(--memora-secondary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {coords.map((c) => (
              <g key={c.label}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="4"
                  fill="var(--memora-surface)"
                  stroke="var(--memora-secondary)"
                  strokeWidth="2"
                />
                <text
                  x={c.x}
                  y="162"
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--memora-muted)"
                >
                  {c.label}
                </text>
              </g>
            ))}
            <g fontSize="11" fill="var(--memora-muted)">
              <text x="4" y="28">99%</text>
              <text x="4" y="76">88%</text>
              <text x="4" y="124">78%</text>
            </g>
          </svg>
        </Card>

        <Card>
          <h2 className="font-display mb-4 text-base font-semibold">
            Mastery breakdown
          </h2>
          <div className="mb-5 flex h-3.5 gap-0.5 overflow-hidden rounded-full bg-border">
            <div
              className="bg-secondary transition-all"
              style={{ width: `${pct(counts.mastered)}%` }}
            />
            <div
              className="bg-warning transition-all"
              style={{ width: `${pct(counts.review)}%` }}
            />
            <div
              className="bg-primary transition-all"
              style={{ width: `${pct(counts.learning)}%` }}
            />
            <div
              className="bg-info transition-all"
              style={{ width: `${pct(counts.new)}%` }}
            />
          </div>
          <div className="space-y-3 text-sm">
            {(
              [
                ["mastered", "Mastered", counts.mastered],
                ["review", "Review", counts.review],
                ["learning", "Learning", counts.learning],
                ["new", "New", counts.new],
              ] as const
            ).map(([variant, label, value]) => (
              <div key={variant} className="flex items-center justify-between">
                <Badge variant={variant}>{label}</Badge>
                <span className="tabular-nums">
                  <strong>{value}</strong>{" "}
                  <span className="text-muted">({pct(value)}%)</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold">
              Activity heatmap
            </h2>
            <p className="text-xs text-muted">
              Last 12 weeks of daily review consistency (mock pattern)
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span
                key={lvl}
                className="inline-block h-3 w-3 rounded-[3px]"
                style={{ backgroundColor: HEAT_VAR[lvl] }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
        <div className="grid max-w-md grid-cols-12 gap-1.5">
          {Array.from({ length: 12 }).map((_, colIdx) => (
            <div key={colIdx} className="grid grid-rows-7 gap-1.5">
              {Array.from({ length: 7 }).map((__, rowIdx) => {
                const level =
                  HEATMAP_PATTERN[(colIdx * 7 + rowIdx) % HEATMAP_PATTERN.length] ??
                  0;
                return (
                  <div
                    key={rowIdx}
                    className="aspect-square rounded-[3px]"
                    style={{ backgroundColor: HEAT_VAR[level] }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
