"use client";

import * as React from "react";
import Link from "next/link";
import {
  BookmarkCheck,
  BookmarkPlus,
  ExternalLink,
  FolderPlus,
  Info,
  StickyNote,
  Trash2,
  Volume2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SourceBadge } from "./source-badge";
import { AttributionCard } from "./attribution-card";
import { useMemora } from "@/components/providers/memora-provider";
import { speakWord } from "@/lib/audio/speech";
import type { DictionaryEntry, DictionarySense } from "@/types/memora";

interface WordDetailViewProps {
  entry: DictionaryEntry;
  matchedAlias?: string | null;
  showOpenFullPage?: boolean;
}

export function WordDetailView({
  entry,
  matchedAlias,
  showOpenFullPage = false,
}: WordDetailViewProps) {
  const {
    words,
    collections,
    preferences,
    addWord,
    updateWord,
    deleteWord,
    toast,
  } = useMemora();

  const [ttsAccent, setTtsAccent] = React.useState<"en-GB" | "en-US">(
    preferences.preferredAccent === "us" ? "en-US" : "en-GB"
  );

  // Save with note / collection modal state (Memora learning feature)
  const [noteModalOpen, setNoteModalOpen] = React.useState(false);
  const [pendingSense, setPendingSense] = React.useState<DictionarySense | null>(
    null
  );
  const [noteText, setNoteText] = React.useState("");
  const [selectedCollection, setSelectedCollection] = React.useState(
    collections[0]?.id ?? "academic"
  );
  const [tagsInput, setTagsInput] = React.useState("");

  const savedMatches = React.useMemo(
    () =>
      words.filter((w) => w.word.toLowerCase() === entry.word.toLowerCase()),
    [words, entry.word]
  );

  const primarySaved = savedMatches[0] ?? null;

  const isSenseSaved = (senseId: string) =>
    savedMatches.some((w) => w.senseId === senseId);

  // Group meanings by part of speech while preserving explicit meaning order.
  const groupedByPos = React.useMemo(() => {
    const groups = new Map<string, DictionarySense[]>();
    const ordered = [...entry.senses].sort((a, b) => a.order - b.order);
    for (const sense of ordered) {
      const existing = groups.get(sense.partOfSpeech) ?? [];
      existing.push(sense);
      groups.set(sense.partOfSpeech, existing);
    }
    return Array.from(groups.entries());
  }, [entry.senses]);

  const openSaveDialog = (sense: DictionarySense | null) => {
    setPendingSense(sense);
    setNoteText(primarySaved?.note ?? "");
    setSelectedCollection(
      primarySaved?.collectionId ?? collections[0]?.id ?? "academic"
    );
    setTagsInput(sense ? sense.partOfSpeech : "");
    setNoteModalOpen(true);
  };

  const quickSaveWord = () => {
    if (primarySaved) {
      openSaveDialog(null);
      return;
    }
    const firstSense = entry.senses[0];
    if (!firstSense) return;
    addWord({
      word: entry.word,
      phonetic:
        entry.pronunciation.ipa ??
        entry.pronunciation.uk ??
        entry.pronunciation.us ??
        "/—/",
      partOfSpeech: firstSense.partOfSpeech,
      meaning: firstSense.englishDefinition ?? firstSense.vietnameseMeaning,
      vietnameseMeaning: firstSense.vietnameseMeaning,
      senseId: firstSense.id,
      dictionarySource: "skypedia",
      example: firstSense.examples[0] ?? "",
      note: "",
      collectionId: collections[0]?.id ?? "academic",
      tags: [firstSense.partOfSpeech],
      status: "new",
      nextReview: "Today",
      isDue: true,
    });
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSense = pendingSense ?? entry.senses[0];
    if (!targetSense) return;

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!pendingSense && primarySaved) {
      updateWord(primarySaved.id, {
        note: noteText.trim(),
        collectionId: selectedCollection,
        tags: tags.length > 0 ? tags : primarySaved.tags,
      });
    } else if (pendingSense && isSenseSaved(pendingSense.id)) {
      const existing = savedMatches.find((w) => w.senseId === pendingSense.id);
      if (existing) {
        updateWord(existing.id, {
          note: noteText.trim(),
          collectionId: selectedCollection,
          tags: tags.length > 0 ? tags : existing.tags,
        });
      }
    } else {
      addWord({
        word: entry.word,
        phonetic:
          entry.pronunciation.ipa ??
          entry.pronunciation.uk ??
          entry.pronunciation.us ??
          "/—/",
        partOfSpeech: targetSense.partOfSpeech,
        meaning: targetSense.englishDefinition ?? targetSense.vietnameseMeaning,
        vietnameseMeaning: targetSense.vietnameseMeaning,
        senseId: targetSense.id,
        dictionarySource: "skypedia",
        example: targetSense.examples[0] ?? "",
        note: noteText.trim(),
        collectionId: selectedCollection,
        tags: tags.length > 0 ? tags : [targetSense.partOfSpeech],
        status: "new",
        nextReview: "Today",
        isDue: true,
      });
    }

    setNoteModalOpen(false);
  };

  const handleSpeak = () => {
    const result = speakWord(entry.word, ttsAccent);
    if (result.spoken) {
      toast(
        `Playing browser text-to-speech (${ttsAccent}) for “${entry.word}”`,
        "info"
      );
    } else {
      toast(
        result.reason ?? "Text-to-speech is not supported in this browser.",
        "info"
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Headword, IPA & Browser Text-to-Speech */}
      <Card>
        {matchedAlias ? (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs text-muted">
            <Info className="h-3.5 w-3.5 text-primary" />
            <span>
              Inflected form{" "}
              <strong className="text-foreground">“{matchedAlias}”</strong>{" "}
              resolved to base entry{" "}
              <strong className="text-foreground">{entry.word}</strong>
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-3xl font-bold tracking-[-0.025em] sm:text-[34px]">
                {entry.word}
              </h2>
              {entry.isPhrase ? <Badge variant="neutral">Phrase</Badge> : null}
              <SourceBadge source={entry.source} />
              {primarySaved ? (
                <Badge variant={primarySaved.status}>
                  Memora: {primarySaved.status}
                </Badge>
              ) : null}
            </div>

            {/* IPA Pronunciation Data */}
            <div className="flex flex-wrap items-center gap-2.5 text-sm">
              {entry.pronunciation.uk ? (
                <span className="rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs">
                  <span className="mr-1 font-semibold uppercase text-muted">
                    UK
                  </span>
                  {entry.pronunciation.uk}
                </span>
              ) : null}
              {entry.pronunciation.us ? (
                <span className="rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs">
                  <span className="mr-1 font-semibold uppercase text-muted">
                    US
                  </span>
                  {entry.pronunciation.us}
                </span>
              ) : null}
              {!entry.pronunciation.uk &&
              !entry.pronunciation.us &&
              entry.pronunciation.ipa ? (
                <span className="rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs">
                  <span className="mr-1 font-semibold uppercase text-muted">
                    {entry.pronunciation.region ?? "IPA"}
                  </span>
                  {entry.pronunciation.ipa}
                </span>
              ) : null}
            </div>

            {/* Explicit Browser Text-to-Speech Control (not original Skypedia audio) */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button variant="outline" size="sm" onClick={handleSpeak}>
                <Volume2 className="h-3.5 w-3.5" />
                Listen (TTS)
              </Button>
              <Select
                aria-label="Browser text-to-speech voice accent"
                value={ttsAccent}
                onChange={(e) =>
                  setTtsAccent(e.target.value as "en-GB" | "en-US")
                }
                className="h-8 w-auto min-w-[130px] text-xs"
              >
                <option value="en-GB">English (UK)</option>
                <option value="en-US">English (US)</option>
              </Select>
              <span className="text-[11px] text-muted">
                Generated by browser text-to-speech (not original Skypedia audio)
              </span>
            </div>
          </div>

          {/* Memora Learning Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={primarySaved ? "secondary" : "primary"}
              onClick={quickSaveWord}
            >
              {primarySaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  Saved ({savedMatches.length})
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  Save word
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openSaveDialog(null)}
            >
              <StickyNote className="h-3.5 w-3.5" />
              Note &amp; collection
            </Button>
            {primarySaved ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteWord(primarySaved.id)}
                aria-label={`Remove ${entry.word} from saved words`}
                className="text-danger hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            ) : null}
            {showOpenFullPage ? (
              <Link href={`/dictionary/${entry.slug}`}>
                <Button variant="ghost" size="sm">
                  Full details
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : null}
          </div>
        </div>

        {/* Word Forms & Inflections */}
        {entry.wordForms.length > 0 ? (
          <div className="mt-5 border-t border-border pt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-muted">
              Word forms &amp; inflections
            </div>
            <div className="flex flex-wrap gap-2">
              {entry.wordForms.map((wf) => (
                <span
                  key={`${wf.label}-${wf.form}`}
                  className="rounded-[7px] border border-border bg-background px-2.5 py-1 text-xs"
                >
                  <span className="text-muted">{wf.label}: </span>
                  <strong className="font-medium text-foreground">
                    {wf.form}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {/* Meanings Grouped by Part of Speech (never merged) */}
      <div className="space-y-4">
        {groupedByPos.map(([pos, senses]) => (
          <Card key={pos} className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold capitalize">
                  {pos}
                </h3>
                <span className="text-xs text-muted">
                  {senses.length} {senses.length === 1 ? "meaning" : "meanings"}
                </span>
              </div>
              <SourceBadge source={entry.source} compact />
            </div>

            <div className="divide-y divide-border">
              {senses.map((sense) => {
                const saved = isSenseSaved(sense.id);
                return (
                  <article
                    key={sense.id}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface-hover text-[11px] font-semibold text-foreground">
                            {sense.order}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                            Meaning {sense.order} · {sense.partOfSpeech}
                          </span>
                        </div>

                        {/* Vietnamese Meaning */}
                        <div className="rounded-[8px] border border-secondary/25 bg-secondary-soft/45 px-3.5 py-2.5 text-[15px] font-semibold text-foreground">
                          {sense.vietnameseMeaning}
                        </div>

                        {/* Optional supporting English gloss */}
                        {sense.englishDefinition ? (
                          <p className="max-w-[66ch] text-sm text-muted">
                            {sense.englishDefinition}
                          </p>
                        ) : null}

                        {/* Corresponding English Example Sentence(s) */}
                        {sense.examples.length > 0 ? (
                          <div className="space-y-1.5 pt-1">
                            {sense.examples.map((ex, exIdx) => (
                              <blockquote
                                key={exIdx}
                                className="border-l-2 border-primary pl-3.5 text-sm italic text-muted"
                              >
                                “{ex}”
                              </blockquote>
                            ))}
                          </div>
                        ) : null}

                        {sense.usageNote ? (
                          <p className="text-xs text-muted">
                            <strong className="text-foreground">Note:</strong>{" "}
                            {sense.usageNote}
                          </p>
                        ) : null}
                      </div>

                      <Button
                        variant={saved ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => openSaveDialog(sense)}
                      >
                        {saved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5" />
                            Meaning saved
                          </>
                        ) : (
                          <>
                            <FolderPlus className="h-3.5 w-3.5" />
                            Save meaning
                          </>
                        )}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      {/* Clear Skypedia CC BY-SA 4.0 Attribution */}
      <AttributionCard />

      {/* Memora Save / Note / Collection Modal */}
      <Dialog
        open={noteModalOpen}
        title={
          pendingSense
            ? `Save meaning #${pendingSense.order} of “${entry.word}”`
            : `Save note & collection for “${entry.word}”`
        }
        description="Memora learning feature — saved to local demo state (not a Skypedia dictionary field)."
        onClose={() => setNoteModalOpen(false)}
      >
        <form onSubmit={handleConfirmSave} className="space-y-3.5">
          {pendingSense ? (
            <div className="rounded-[8px] border border-border bg-background p-3 text-xs">
              <div className="mb-1 flex items-center gap-2">
                <span className="font-semibold capitalize text-muted">
                  {pendingSense.partOfSpeech}
                </span>
                <SourceBadge source="skypedia" compact />
              </div>
              <div className="font-semibold text-foreground">
                {pendingSense.vietnameseMeaning}
              </div>
              {pendingSense.examples[0] ? (
                <div className="mt-1 italic text-muted">
                  “{pendingSense.examples[0]}”
                </div>
              ) : null}
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Collection
            </label>
            <Select
              value={selectedCollection}
              onChange={(e) => setSelectedCollection(e.target.value)}
            >
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Personal note
            </label>
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add context, mnemonic, or exam usage tip..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Tags (comma separated)
            </label>
            <Input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="IELTS, writing"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setNoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save to Memora
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
