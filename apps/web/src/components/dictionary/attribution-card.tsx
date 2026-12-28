import { ExternalLink, Scale } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SKYPEDIA_SOURCE_META } from "@/data/mock";

/**
 * Clear dictionary source attribution required for CC BY-SA 4.0 compliance.
 * Also clarifies that Memora learning features (saving, notes, collections, SRS)
 * are separate from Skypedia dictionary data.
 */
export function AttributionCard() {
  return (
    <Card className="space-y-2.5 bg-background/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Scale className="h-4 w-4 text-secondary" />
          <span>Dictionary Source Attribution</span>
        </div>
        <a
          href={SKYPEDIA_SOURCE_META.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-secondary-soft px-2.5 py-0.5 text-[11px] font-semibold text-secondary hover:underline"
        >
          {SKYPEDIA_SOURCE_META.license}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <p className="text-xs leading-relaxed text-muted">
        Dictionary data source:{" "}
        <strong className="font-semibold text-foreground">
          {SKYPEDIA_SOURCE_META.name}
        </strong>
        . {SKYPEDIA_SOURCE_META.attributionSummary}{" "}
        <a
          href={SKYPEDIA_SOURCE_META.repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
        >
          View repository &amp; attribution
          <ExternalLink className="h-3 w-3" />
        </a>
      </p>

      <p className="text-[11px] leading-relaxed text-muted">
        <strong>Notice:</strong> Entries currently displayed in this frontend
        build are <em>illustrative mock samples</em> modeling the Skypedia
        structure—not verbatim dataset records. Skypedia data is open-licensed
        and not proprietary to Memora. Saved words, personal notes, collections,
        and review scheduling are Memora learning features.
      </p>
    </Card>
  );
}
