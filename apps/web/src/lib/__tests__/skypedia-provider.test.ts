import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  normalizeSkypediaPos,
  SkypediaDictionaryProvider,
} from "@/lib/dictionary/skypedia-provider";

describe("SkypediaDictionaryProvider", () => {
  it("normalizes Skypedia POS codes cleanly", () => {
    expect(normalizeSkypediaPos("N")).toBe("noun");
    expect(normalizeSkypediaPos("V")).toBe("verb");
    expect(normalizeSkypediaPos("A")).toBe("adjective");
    expect(normalizeSkypediaPos("E")).toBe("preposition");
    expect(normalizeSkypediaPos("idiom")).toBe("idiom");
    expect(normalizeSkypediaPos(null)).toBe("other");
  });

  it("exposes accurate CC BY-SA 4.0 provider metadata", () => {
    const provider = new SkypediaDictionaryProvider({} as SupabaseClient);
    const meta = provider.getProviderMetadata();
    expect(meta.providerId).toBe("skypedia");
    expect(meta.license).toBe("CC BY-SA 4.0");
    expect(meta.sourceUrl).toBe(
      "https://github.com/skypediacode/english-vietnamese-dictionary"
    );
  });

  it("maps word details, pronunciations, ordered senses, and examples", async () => {
    const entryRow = {
      id: "11111111-1111-1111-1111-111111111111",
      headword: "run",
      language_code: "en",
      lemma: null,
      source_entry_id: "42",
    };

    const mockSupabase = {
      from: vi.fn((table: string) => {
        if (table === "dictionary_entries") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: entryRow, error: null }),
              }),
            }),
          };
        }
        if (table === "dictionary_pronunciations") {
          return {
            select: () => ({
              eq: () => ({
                order: async () => ({
                  data: [{ id: "p-1", ipa: "/rʌn/", region: "BrE" }],
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "dictionary_senses") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  order: async () => ({
                    data: [
                      {
                        id: "s-1",
                        vietnamese_meaning: "chạy",
                        part_of_speech: "V",
                        sub_part_of_speech: null,
                        sense_order: 1,
                        dictionary_examples: [
                          {
                            id: "ex-1",
                            sentence: "She runs every morning.",
                            language_code: "en",
                          },
                        ],
                      },
                    ],
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        throw new Error(`Unexpected table: ${table}`);
      }),
    } as unknown as SupabaseClient;

    const provider = new SkypediaDictionaryProvider(mockSupabase);
    const details = await provider.getWordDetails("run");

    expect(details).not.toBeNull();
    expect(details?.headword).toBe("run");
    expect(details?.pronunciations[0]).toEqual({
      id: "p-1",
      ipa: "/rʌn/",
      region: "BrE",
    });
    expect(details?.senses[0]?.partOfSpeech).toBe("verb");
    expect(details?.senses[0]?.meaning).toBe("chạy");
    expect(details?.senses[0]?.examples[0]?.sentence).toBe(
      "She runs every morning."
    );
  });
});
