import { describe, expect, it } from "vitest";
import { SkypediaSqliteProvider } from "@/lib/dictionary/sqlite-provider";

const provider = new SkypediaSqliteProvider();
const runIfDbPresent = provider.isAvailable() ? describe : describe.skip;

runIfDbPresent("Skypedia real SQLite database integration", () => {
  it("reports real record counts matching the official Skypedia dataset", () => {
    const counts = provider.getTableCounts();
    expect(counts).not.toBeNull();
    expect(counts!.words).toBeGreaterThan(100_000);
    expect(counts!.definitions).toBeGreaterThan(100_000);
    expect(counts!.word_definitions).toBeGreaterThan(100_000);
    expect(counts!.pronunciations).toBeGreaterThan(100_000);
  });

  it("performs exact and case-insensitive English word lookup", async () => {
    const lower = await provider.getWordDetails("record");
    const upper = await provider.getWordDetails("RECORD");
    expect(lower).not.toBeNull();
    expect(upper).not.toBeNull();
    expect(lower?.headword).toBe(upper?.headword);
    expect(lower!.senses.length).toBeGreaterThan(1);
    expect(lower!.pronunciations.length).toBeGreaterThan(0);
    expect(lower!.senses[0]?.meaning.length).toBeGreaterThan(0);
    expect(lower!.senses[0]?.senseOrder).toBe(1);
  });

  it("supports phrase lookup and related phrase suggestions", async () => {
    const phrase = await provider.getWordDetails("give up");
    expect(phrase).not.toBeNull();
    expect(phrase?.headword.toLowerCase()).toBe("give up");
    expect(phrase!.senses.length).toBeGreaterThan(0);

    const related = await provider.getRelatedPhrases("give", 5);
    expect(related.length).toBeGreaterThan(0);
  });

  it("returns prefix autocomplete suggestions and handles unknown words honestly", async () => {
    const start = performance.now();
    const matches = await provider.searchWord("mem", 10);
    const elapsedMs = performance.now() - start;

    expect(matches.length).toBeGreaterThan(0);
    expect(elapsedMs).toBeLessThan(1500);

    const missing = await provider.getWordDetails("xyznotarealword12345");
    expect(missing).toBeNull();
  });

  it("preserves Skypedia CC BY-SA 4.0 attribution metadata", () => {
    const meta = provider.getProviderMetadata();
    expect(meta.providerId).toBe("skypedia");
    expect(meta.license).toBe("CC BY-SA 4.0");
    expect(meta.sourceCommit).toMatch(/^[0-9a-f]{40}$/);
  });
});
