import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoraProvider } from "@/components/providers/memora-provider";
import { WordDetailView } from "@/components/dictionary/word-detail-view";
import { searchDictionaryApi } from "@/lib/dictionary/client";
import {
  findDictionaryEntry,
  getSpellingSuggestions,
  MOCK_DICTIONARY,
} from "@/data/mock";

describe("Skypedia English–Vietnamese dictionary UI", () => {
  it("resolves inflected forms case-insensitively", () => {
    const res = findDictionaryEntry("RAN");
    expect(res.entry?.word).toBe("run");
    expect(res.matchedAlias).toBe("ran");
  });

  it("supports phrase lookup", () => {
    const res = findDictionaryEntry("take into account");
    expect(res.entry?.isPhrase).toBe(true);
    expect(res.entry?.word).toBe("take into account");
  });

  it("suggests spelling corrections for minor typos", () => {
    const suggestions = getSpellingSuggestions("ephemral");
    expect(suggestions.some((s) => s.word === "ephemeral")).toBe(true);
  });

  it("renders grouped Vietnamese meanings, TTS label, and Skypedia CC BY-SA 4.0 attribution", () => {
    const ephemeral = MOCK_DICTIONARY[0]!;
    render(
      <MemoraProvider>
        <WordDetailView entry={ephemeral} />
      </MemoraProvider>
    );

    expect(screen.getAllByText(/Skypedia/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/CC BY-SA 4\.0/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/phù du, chóng tàn/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/not original Skypedia audio/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View repository & attribution/i })
    ).toHaveAttribute(
      "href",
      "https://github.com/skypediacode/english-vietnamese-dictionary"
    );
  });

  it("allows removing a saved word directly from WordDetailView", () => {
    const ephemeral = MOCK_DICTIONARY[0]!;
    render(
      <MemoraProvider>
        <WordDetailView entry={ephemeral} />
      </MemoraProvider>
    );

    const removeBtn = screen.getByRole("button", {
      name: /Remove ephemeral from saved words/i,
    });
    fireEvent.click(removeBtn);
    expect(
      screen.getByRole("button", { name: /Save word/i })
    ).toBeInTheDocument();
  });

  it("reports honest mock fallback when API returns not_configured", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          providers: [{ provider: "skypedia", status: "not_configured" }],
        }),
      })
    );

    const res = await searchDictionaryApi("ephemeral");
    expect(res.status).toBe("not_configured");
    expect(res.isMockFallback).toBe(true);
    vi.unstubAllGlobals();
  });
});
