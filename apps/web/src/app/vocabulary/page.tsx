"use client";

import * as React from "react";
import {
  BookOpen,
  ExternalLink,
  FolderPlus,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/feedback";
import { SourceBadge } from "@/components/dictionary/source-badge";
import { useMemora } from "@/components/providers/memora-provider";
import type { VocabularyStatus, VocabularyWord } from "@/types/memora";

type FilterValue = "all" | "due" | VocabularyStatus;

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "due", label: "Due" },
  { value: "new", label: "New" },
  { value: "learning", label: "Learning" },
  { value: "review", label: "Review" },
  { value: "mastered", label: "Mastered" },
];

export default function VocabularyPage() {
  const {
    words,
    collections,
    addWord,
    updateWord,
    deleteWord,
    addCollection,
    deleteCollection,
  } = useMemora();

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<FilterValue>("all");
  const [collectionFilter, setCollectionFilter] = React.useState<string>("all");
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("list");

  // Add / Edit word dialog state
  const [wordModalOpen, setWordModalOpen] = React.useState(false);
  const [editingWord, setEditingWord] = React.useState<VocabularyWord | null>(null);
  const [formWord, setFormWord] = React.useState("");
  const [formMeaning, setFormMeaning] = React.useState("");
  const [formExample, setFormExample] = React.useState("");
  const [formNote, setFormNote] = React.useState("");
  const [formCollection, setFormCollection] = React.useState(
    collections[0]?.id ?? "academic"
  );
  const [formTags, setFormTags] = React.useState("");
  const [formErrors, setFormErrors] = React.useState<{
    word?: string;
    meaning?: string;
  }>({});

  // Collection management dialog
  const [colModalOpen, setColModalOpen] = React.useState(false);
  const [newColName, setNewColName] = React.useState("");
  const [newColDesc, setNewColDesc] = React.useState("");
  const [colError, setColError] = React.useState<string | null>(null);

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = React.useState<VocabularyWord | null>(null);

  const filteredWords = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((item) => {
      const matchSearch =
        !q ||
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "due" ? item.isDue : item.status === statusFilter);
      const matchCol =
        collectionFilter === "all" || item.collectionId === collectionFilter;
      return matchSearch && matchStatus && matchCol;
    });
  }, [words, search, statusFilter, collectionFilter]);

  const openAddWord = () => {
    setEditingWord(null);
    setFormWord("");
    setFormMeaning("");
    setFormExample("");
    setFormNote("");
    setFormCollection(collections[0]?.id ?? "academic");
    setFormTags("");
    setFormErrors({});
    setWordModalOpen(true);
  };

  const openEditWord = (word: VocabularyWord) => {
    setEditingWord(word);
    setFormWord(word.word);
    setFormMeaning(word.meaning);
    setFormExample(word.example);
    setFormNote(word.note);
    setFormCollection(word.collectionId);
    setFormTags(word.tags.join(", "));
    setFormErrors({});
    setWordModalOpen(true);
  };

  const handleWordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: { word?: string; meaning?: string } = {};
    if (!formWord.trim()) errs.word = "Word is required.";
    if (!formMeaning.trim()) errs.meaning = "Definition or meaning is required.";
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const parsedTags = formTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingWord) {
      updateWord(editingWord.id, {
        word: formWord.trim(),
        meaning: formMeaning.trim(),
        example: formExample.trim(),
        note: formNote.trim(),
        collectionId: formCollection,
        tags: parsedTags,
      });
    } else {
      addWord({
        word: formWord.trim(),
        phonetic: "/—/",
        partOfSpeech: "word",
        meaning: formMeaning.trim(),
        example: formExample.trim(),
        note: formNote.trim(),
        collectionId: formCollection,
        tags: parsedTags,
        status: "new",
        nextReview: "Today",
        isDue: true,
      });
    }
    setWordModalOpen(false);
  };

  const handleCollectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) {
      setColError("Collection name is required.");
      return;
    }
    addCollection(newColName.trim(), newColDesc.trim());
    setNewColName("");
    setNewColDesc("");
    setColError(null);
  };

  const collectionName = (id: string) =>
    collections.find((c) => c.id === id)?.name ?? "General";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight">
            Vocabulary
          </h1>
          <p className="mt-1 text-sm text-muted">
            {words.length} words saved across {collections.length} collections
            (local demo state).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setColModalOpen(true)}>
            <FolderPlus className="h-4 w-4" />
            Collections
          </Button>
          <Button variant="primary" onClick={openAddWord}>
            <Plus className="h-4 w-4" />
            Add word
          </Button>
        </div>
      </header>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              aria-label="Filter saved words"
              placeholder="Filter saved words..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            aria-label="Filter by collection"
            value={collectionFilter}
            onChange={(e) => setCollectionFilter(e.target.value)}
            className="w-44"
          >
            <option value="all">All collections</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-[8px] border border-border bg-surface p-0.5 sm:flex">
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode("list")}
              className={`cursor-pointer rounded-[6px] p-1.5 ${
                viewMode === "list"
                  ? "bg-primary-soft text-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode("grid")}
              className={`cursor-pointer rounded-[6px] p-1.5 ${
                viewMode === "grid"
                  ? "bg-primary-soft text-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Status Chips */}
      <div className="flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => {
          const active = statusFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-transparent bg-primary-soft font-semibold text-primary"
                  : "border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Word Listing */}
      {filteredWords.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No matching words"
          description="Try clearing your search or status filter, or add a new word to your library."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setCollectionFilter("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWords.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/dictionary/${item.word.toLowerCase().replace(/\s+/g, "-")}`}
                      className="inline-flex items-center gap-1 font-display text-lg font-bold hover:text-primary"
                    >
                      {item.word}
                      <ExternalLink className="h-3.5 w-3.5 text-muted" />
                    </Link>
                    <div className="text-xs text-muted">{item.phonetic}</div>
                  </div>
                  <Badge variant={item.status}>{item.status}</Badge>
                </div>
                <p className="mt-3 text-sm text-foreground/90">{item.meaning}</p>
                {item.vietnameseMeaning ? (
                  <p className="mt-1.5 text-xs font-medium text-secondary">
                    VI: {item.vietnameseMeaning}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.dictionarySource ? (
                    <SourceBadge source={item.dictionarySource} compact />
                  ) : null}
                  <span className="rounded-[6px] border border-border px-2 py-0.5 text-[11px] text-muted">
                    {collectionName(item.collectionId)}
                  </span>
                  {item.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-[6px] border border-border px-2 py-0.5 text-[11px] text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="tabular-nums text-xs text-muted">
                  Next: {item.nextReview}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${item.word}`}
                    onClick={() => openEditWord(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${item.word}`}
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden p-0 sm:p-0">
          <div className="hidden grid-cols-[1.5fr_1fr_110px_96px_80px] border-b border-border px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.04em] text-muted sm:grid">
            <div>Word</div>
            <div>Collection / Tags</div>
            <div>Status</div>
            <div>Next review</div>
            <div />
          </div>
          <div className="divide-y divide-border">
            {filteredWords.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:grid-cols-[1.5fr_1fr_110px_96px_80px]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dictionary/${item.word.toLowerCase().replace(/\s+/g, "-")}`}
                      className="font-display text-[15px] font-semibold hover:text-primary"
                    >
                      {item.word}
                    </Link>
                    {item.dictionarySource ? (
                      <SourceBadge source={item.dictionarySource} compact />
                    ) : null}
                  </div>
                  <div className="truncate text-xs text-muted">
                    {item.vietnameseMeaning
                      ? `${item.vietnameseMeaning} — ${item.meaning}`
                      : item.meaning}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-medium">
                    {collectionName(item.collectionId)}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {item.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[5px] border border-border px-1.5 py-0.5 text-[10.5px] text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <Badge variant={item.status}>{item.status}</Badge>
                </div>
                <div className="hidden tabular-nums text-xs text-muted sm:block">
                  {item.nextReview}
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${item.word}`}
                    onClick={() => openEditWord(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${item.word}`}
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Add / Edit Word Modal */}
      <Dialog
        open={wordModalOpen}
        title={editingWord ? `Edit “${editingWord.word}”` : "Add word"}
        description="Changes are stored in local React state for this frontend demo."
        onClose={() => setWordModalOpen(false)}
      >
        <form onSubmit={handleWordSubmit} className="space-y-3.5" noValidate>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Word *
            </label>
            <Input
              value={formWord}
              onChange={(e) => {
                setFormWord(e.target.value);
                setFormErrors((prev) => ({ ...prev, word: undefined }));
              }}
              placeholder="e.g., succinct"
            />
            {formErrors.word ? (
              <p className="mt-1 text-xs text-danger">{formErrors.word}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Meaning *
            </label>
            <Input
              value={formMeaning}
              onChange={(e) => {
                setFormMeaning(e.target.value);
                setFormErrors((prev) => ({ ...prev, meaning: undefined }));
              }}
              placeholder="Briefly and clearly expressed"
            />
            {formErrors.meaning ? (
              <p className="mt-1 text-xs text-danger">{formErrors.meaning}</p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Collection
            </label>
            <Select
              value={formCollection}
              onChange={(e) => setFormCollection(e.target.value)}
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
              Example sentence
            </label>
            <Textarea
              value={formExample}
              onChange={(e) => setFormExample(e.target.value)}
              placeholder="Use the word in context..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Personal note
            </label>
            <Input
              value={formNote}
              onChange={(e) => setFormNote(e.target.value)}
              placeholder="Mnemonic, exam tip, or source..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Tags (comma separated)
            </label>
            <Input
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="IELTS, writing"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setWordModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingWord ? "Save changes" : "Add word"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Collection Management Modal */}
      <Dialog
        open={colModalOpen}
        title="Manage collections"
        description="Organize your vocabulary into focused study decks."
        onClose={() => setColModalOpen(false)}
      >
        <div className="space-y-4">
          <div className="divide-y divide-border rounded-[10px] border border-border">
            {collections.map((col) => (
              <div
                key={col.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{col.name}</div>
                  {col.description ? (
                    <div className="truncate text-xs text-muted">
                      {col.description}
                    </div>
                  ) : null}
                </div>
                {collections.length > 1 ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete collection ${col.name}`}
                    onClick={() => deleteCollection(col.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </Button>
                ) : null}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCollectionSubmit}
            className="space-y-3 border-t border-border pt-4"
            noValidate
          >
            <div className="text-xs font-semibold uppercase tracking-[0.04em] text-muted">
              New collection
            </div>
            <div>
              <Input
                placeholder="Collection name *"
                value={newColName}
                onChange={(e) => {
                  setNewColName(e.target.value);
                  setColError(null);
                }}
              />
              {colError ? (
                <p className="mt-1 text-xs text-danger">{colError}</p>
              ) : null}
            </div>
            <Input
              placeholder="Short description (optional)"
              value={newColDesc}
              onChange={(e) => setNewColDesc(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setColModalOpen(false)}>
                Done
              </Button>
              <Button type="submit" variant="primary">
                Create collection
              </Button>
            </div>
          </form>
        </div>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteTarget)}
        title={`Remove “${deleteTarget?.word ?? ""}”?`}
        description="This removes the word from your local demo library."
        onClose={() => setDeleteTarget(null)}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (deleteTarget) deleteWord(deleteTarget.id);
              setDeleteTarget(null);
            }}
          >
            Remove
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
