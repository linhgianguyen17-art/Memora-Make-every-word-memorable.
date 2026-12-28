/**
 * Provider-independent frontend dictionary interfaces.
 * Keeps UI components strictly decoupled from Skypedia's raw SQLite schema
 * or any external provider's database column names.
 */

export interface DictionarySource {
  id: string;
  name: string;
  shortName: string;
  license: string;
  licenseUrl?: string;
  repositoryUrl?: string;
  isMockData?: boolean;
}

export interface DictionaryPronunciation {
  ipa: string;
  region?: string;
}

export interface DictionaryExample {
  text: string;
  translation?: string;
}

export interface DictionarySense {
  id: string;
  order: number;
  partOfSpeech: string;
  vietnameseMeaning: string;
  englishDefinition?: string;
  examples: DictionaryExample[];
  usageNote?: string;
  source: DictionarySource;
}

export interface DictionaryEntry {
  id: string;
  headword: string;
  slug: string;
  isPhrase?: boolean;
  pronunciations: DictionaryPronunciation[];
  senses: DictionarySense[];
  source: DictionarySource;
}

export interface DictionarySearchResult {
  query: string;
  status: "ok" | "not_found" | "not_configured" | "error";
  entries: DictionaryEntry[];
  suggestions: string[];
  message?: string;
  isMockFallback: boolean;
}
