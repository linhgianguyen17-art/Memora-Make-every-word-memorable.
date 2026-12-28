import { BookMarked } from "lucide-react";
import { SKYPEDIA_SOURCE_META } from "@/data/mock";
import type { DictionarySource } from "@/types/memora";
import { cn } from "@/lib/utils";

export function SourceBadge({
  source,
  compact = false,
  className,
}: {
  source: DictionarySource;
  compact?: boolean;
  className?: string;
}) {
  void source;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-secondary-soft px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.015em] text-secondary",
        className
      )}
      title={`${SKYPEDIA_SOURCE_META.name} (${SKYPEDIA_SOURCE_META.license})`}
    >
      <BookMarked className="h-3 w-3" strokeWidth={2} />
      {compact
        ? SKYPEDIA_SOURCE_META.shortName
        : `${SKYPEDIA_SOURCE_META.shortName} · ${SKYPEDIA_SOURCE_META.license}`}
    </span>
  );
}
