"use client";

import * as React from "react";
import Link from "next/link";
import { FolderKanban, Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/feedback";
import { SourceBadge } from "@/components/dictionary/source-badge";
import { useMemora } from "@/components/providers/memora-provider";

export default function CollectionsPage() {
  const { words, collections, addCollection, deleteCollection } = useMemora();
  const [selectedId, setSelectedId] = React.useState<string>(
    collections[0]?.id ?? ""
  );
  const [modalOpen, setModalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const selectedCollection =
    collections.find((c) => c.id === selectedId) ?? collections[0] ?? null;

  const selectedWords = React.useMemo(
    () =>
      selectedCollection
        ? words.filter((w) => w.collectionId === selectedCollection.id)
        : [],
    [words, selectedCollection]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Collection name is required.");
      return;
    }
    addCollection(name.trim(), description.trim());
    setName("");
    setDescription("");
    setError(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight">
            Collections
          </h1>
          <p className="mt-1 text-sm text-muted">
            Organize saved English–Vietnamese words into focused study decks.
          </p>
        </div>
        <Button variant="primary" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New collection
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((col) => {
          const count = words.filter((w) => w.collectionId === col.id).length;
          const active = selectedCollection?.id === col.id;
          return (
            <Card
              key={col.id}
              onClick={() => setSelectedId(col.id)}
              className={`cursor-pointer space-y-2 transition-colors ${
                active ? "border-primary bg-primary-soft/25" : "hover:border-primary/60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-semibold">
                    {col.name}
                  </h2>
                </div>
                {collections.length > 1 ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete collection ${col.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCollection(col.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-danger" />
                  </Button>
                ) : null}
              </div>
              <p className="text-xs text-muted">
                {col.description || "Custom vocabulary deck"}
              </p>
              <div className="pt-1 text-xs font-medium text-foreground">
                <span className="tabular-nums">{count}</span>{" "}
                {count === 1 ? "word" : "words"}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Words inside selected collection */}
      {selectedCollection ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              Words in “{selectedCollection.name}”
            </h2>
            <Link href="/dictionary">
              <Button variant="outline" size="sm">
                Add from Dictionary
              </Button>
            </Link>
          </div>

          {selectedWords.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="h-5 w-5" />}
              title="This collection is empty"
              description="Save words or specific senses from the Dictionary to populate this deck."
            />
          ) : (
            <Card className="divide-y divide-border p-0 sm:p-0">
              {selectedWords.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dictionary/${w.word.toLowerCase().replace(/\s+/g, "-")}`}
                        className="font-display text-sm font-semibold hover:text-primary"
                      >
                        {w.word}
                      </Link>
                      {w.dictionarySource ? (
                        <SourceBadge source={w.dictionarySource} compact />
                      ) : null}
                    </div>
                    <div className="text-xs text-muted">
                      {w.vietnameseMeaning ?? w.meaning}
                    </div>
                  </div>
                  <Badge variant={w.status}>{w.status}</Badge>
                </div>
              ))}
            </Card>
          )}
        </div>
      ) : null}

      <Dialog
        open={modalOpen}
        title="Create collection"
        description="Group related words for focused daily review."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-3.5" noValidate>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Name *
            </label>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g., IELTS Speaking Part 2"
            />
            {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Description
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
