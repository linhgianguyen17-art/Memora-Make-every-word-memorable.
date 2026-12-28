import { z } from "zod";

export type ProviderId = "cambridge" | "oxford";

export type LookupStatus =
  | "ok"
  | "not_found"
  | "not_configured"
  | "rate_limited"
  | "error";

export interface ProviderLicenseMetadata {
  licenseType: "commercial_api" | "open_license" | "internal_seed" | "unverified";
  allowsPersistentStorage: boolean;
  allowsCachingHours: number;
  supportsVietnamese: boolean;
  attributionText: string;
}

export const normalizedSenseSchema = z.object({
  sourceProvider: z.enum(["cambridge", "oxford"]),
  sourceSenseId: z.string().min(1).nullable().optional(),
  partOfSpeech: z.string().min(1).max(40),
  englishDefinition: z.string().min(1),
  vietnameseTranslation: z.string().min(1).nullable().optional(),
  examples: z.array(z.string()).default([]),
  grammaticalLabels: z.array(z.string()).default([]),
  usageLabels: z.array(z.string()).default([]),
  synonyms: z.array(z.string()).default([]),
  antonyms: z.array(z.string()).default([]),
  attributionText: z.string().min(1),
});

export type NormalizedSense = z.infer<typeof normalizedSenseSchema>;

export const normalizedEntrySchema = z.object({
  sourceProvider: z.enum(["cambridge", "oxford"]),
  sourceEntryId: z.string().min(1),
  headword: z.string().min(1).max(120),
  lemma: z.string().min(1).max(120).nullable().optional(),
  inflectedForms: z.array(z.string()).default([]),
  language: z.string().min(2).max(12).default("en"),
  phoneticUk: z.string().nullable().optional(),
  phoneticUs: z.string().nullable().optional(),
  audioUrlUk: z.string().url().nullable().optional(),
  audioUrlUs: z.string().url().nullable().optional(),
  attributionText: z.string().min(1),
  senses: z.array(normalizedSenseSchema),
});

export type NormalizedDictionaryEntry = z.infer<typeof normalizedEntrySchema>;

export interface ProviderLookupResult {
  provider: ProviderId;
  status: LookupStatus;
  entries: NormalizedDictionaryEntry[];
  license: ProviderLicenseMetadata;
  message?: string;
}

export interface DictionaryProviderAdapter {
  readonly id: ProviderId;
  readonly displayName: string;
  readonly license: ProviderLicenseMetadata;
  isConfigured(): boolean;
  lookup(word: string, options?: { language?: string }): Promise<ProviderLookupResult>;
}
