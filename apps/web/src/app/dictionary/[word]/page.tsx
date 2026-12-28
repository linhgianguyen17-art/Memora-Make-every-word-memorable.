"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { WordDetailView } from "@/components/dictionary/word-detail-view";
import { findDictionaryEntry } from "@/data/mock";

export default function WordDetailsPage({
  params,
}: {
  params: Promise<{ word: string }>;
}) {
  const { word } = React.use(params);
  const decoded = decodeURIComponent(word).replace(/-/g, " ");
  const { entry, matchedAlias } = findDictionaryEntry(decoded);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dictionary">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Dictionary
          </Button>
        </Link>
        <span className="text-xs text-muted">Word Details</span>
      </div>

      {entry ? (
        <WordDetailView entry={entry} matchedAlias={matchedAlias} />
      ) : (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title={`Word “${decoded}” not found`}
          description="This word isn't included in the local demo dictionary dataset."
          action={
            <Link href="/dictionary">
              <Button variant="primary" size="sm">
                Return to Dictionary
              </Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
