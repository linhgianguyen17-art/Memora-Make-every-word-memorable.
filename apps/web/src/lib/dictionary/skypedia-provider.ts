import type { SupabaseClient } from "@supabase/supabase-js";

export interface DictionaryProviderMetadata {
  providerId: string;
  providerName: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  attributionText: string;
}

export interface ProviderPronunciation {
  id: string;
  ipa: string;
  region: string | null;
}

export interface ProviderExample {
  id: string;
  sentence: string;
  languageCode: string;
}

export interface ProviderSense {
  id: string;
  meaning: string;
  partOfSpeech: string;
  subPartOfSpeech: string | null;
  senseOrder: number;
  examples: ProviderExample[];
}

export interface ProviderWordSummary {
  id: string;
  headword: string;
  languageCode: string;
  lemma: string | null;
  sourceEntryId: string;
}

export interface ProviderWordDetails extends ProviderWordSummary {
  pronunciations: ProviderPronunciation[];
  senses: ProviderSense[];
  metadata: DictionaryProviderMetadata;
}

/**
 * Provider-independent dictionary contract isolating Skypedia queries
 * from Memora's Website, Extension, and Vocabulary layers.
 */
export interface DictionaryProvider {
  searchWord(query: string, limit?: number): Promise<ProviderWordSummary[]>;
  getWordDetails(wordOrId: string): Promise<ProviderWordDetails | null>;
  getPronunciation(dictionaryEntryId: string): Promise<ProviderPronunciation[]>;
  getProviderMetadata(): DictionaryProviderMetadata;
}

const POS_LABEL_MAP: Record<string, string> = {
  N: "noun",
  V: "verb",
  A: "adjective",
  E: "preposition",
  D: "adverb",
  adv: "adverb",
  phrase: "phrase",
  idiom: "idiom",
  abbrev: "abbreviation",
  prefix: "prefix",
};

export function normalizeSkypediaPos(rawPos: string | null | undefined): string {
  if (!rawPos) return "other";
  const trimmed = rawPos.trim();
  return POS_LABEL_MAP[trimmed] ?? trimmed.toLowerCase();
}

export const SKYPEDIA_METADATA: DictionaryProviderMetadata = {
  providerId: "skypedia",
  providerName: "Skypedia English–Vietnamese Dictionary",
  sourceUrl: "https://github.com/skypediacode/english-vietnamese-dictionary",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  attributionText:
    "Based on Skypedia (https://github.com/skypediacode/english-vietnamese-dictionary), derived from MinhQND Dictionary, Wiktionary, and other open-source resources. Licensed under CC BY-SA 4.0.",
};

export class SkypediaDictionaryProvider implements DictionaryProvider {
  constructor(private readonly supabase: SupabaseClient) {}

  getProviderMetadata(): DictionaryProviderMetadata {
    return SKYPEDIA_METADATA;
  }

  async searchWord(query: string, limit = 20): Promise<ProviderWordSummary[]> {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];

    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const { data, error } = await this.supabase
      .from("dictionary_entries")
      .select("id, headword, language_code, lemma, source_entry_id")
      .ilike("normalized_headword", `${clean}%`)
      .order("normalized_headword", { ascending: true })
      .limit(safeLimit);

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id as string,
      headword: row.headword as string,
      languageCode: row.language_code as string,
      lemma: (row.lemma as string | null) ?? null,
      sourceEntryId: row.source_entry_id as string,
    }));
  }

  async getPronunciation(
    dictionaryEntryId: string
  ): Promise<ProviderPronunciation[]> {
    const { data, error } = await this.supabase
      .from("dictionary_pronunciations")
      .select("id, ipa, region")
      .eq("dictionary_entry_id", dictionaryEntryId)
      .order("region", { ascending: true });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id as string,
      ipa: row.ipa as string,
      region: (row.region as string | null) ?? null,
    }));
  }

  async getWordDetails(wordOrId: string): Promise<ProviderWordDetails | null> {
    const clean = wordOrId.trim();
    if (!clean) return null;

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        clean
      );

    const entryQuery = this.supabase
      .from("dictionary_entries")
      .select("id, headword, language_code, lemma, source_entry_id");

    const { data: entry, error: entryErr } = await (isUuid
      ? entryQuery.eq("id", clean).maybeSingle()
      : entryQuery.eq("normalized_headword", clean.toLowerCase()).maybeSingle());

    if (entryErr || !entry) return null;

    const [pronunciations, sensesRes] = await Promise.all([
      this.getPronunciation(entry.id as string),
      this.supabase
        .from("dictionary_senses")
        .select(
          `
          id, vietnamese_meaning, vietnamese_translation, english_definition,
          part_of_speech, sub_part_of_speech, sense_order,
          dictionary_examples (id, sentence, language_code)
          `
        )
        .eq("dictionary_entry_id", entry.id)
        .eq("source_provider", "skypedia")
        .order("sense_order", { ascending: true }),
    ]);

    const rawSenses = sensesRes.data ?? [];
    const senses: ProviderSense[] = rawSenses.map((s) => {
      const exRows = Array.isArray(s.dictionary_examples)
        ? s.dictionary_examples
        : [];
      return {
        id: s.id as string,
        meaning: (s.vietnamese_meaning ??
          s.vietnamese_translation ??
          s.english_definition ??
          "") as string,
        partOfSpeech: normalizeSkypediaPos(s.part_of_speech as string),
        subPartOfSpeech: (s.sub_part_of_speech as string | null) ?? null,
        senseOrder: Number(s.sense_order ?? 0),
        examples: exRows.map((ex: Record<string, unknown>) => ({
          id: String(ex.id),
          sentence: String(ex.sentence),
          languageCode: String(ex.language_code ?? "en"),
        })),
      };
    });

    return {
      id: entry.id as string,
      headword: entry.headword as string,
      languageCode: entry.language_code as string,
      lemma: (entry.lemma as string | null) ?? null,
      sourceEntryId: entry.source_entry_id as string,
      pronunciations,
      senses,
      metadata: this.getProviderMetadata(),
    };
  }
}
