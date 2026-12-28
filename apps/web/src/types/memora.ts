export type VocabularyStatus = "new" | "learning" | "review" | "mastered";

export type ReviewRating = "again" | "hard" | "good" | "easy";

export type DictionarySource = "skypedia";

export type AccentPreference = "uk" | "us";

export interface PronunciationInfo {
  ipa?: string;
  uk?: string;
  us?: string;
  region?: string;
}

export interface WordForm {
  label: string;
  form: string;
}

export interface DictionarySense {
  id: string;
  order: number;
  source: DictionarySource;
  partOfSpeech: string;
  vietnameseMeaning: string;
  englishDefinition?: string;
  examples: string[];
  usageNote?: string;
}

export interface DictionaryEntry {
  word: string;
  slug: string;
  isPhrase?: boolean;
  pronunciation: PronunciationInfo;
  wordForms: WordForm[];
  /** Inflected/variant strings resolved during local lookup */
  searchAliases?: string[];
  source: DictionarySource;
  senses: DictionarySense[];
}

export interface CollectionItem {
  id: string;
  name: string;
  description: string;
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  vietnameseMeaning?: string;
  senseId?: string;
  dictionarySource?: DictionarySource;
  example: string;
  note: string;
  collectionId: string;
  tags: string[];
  status: VocabularyStatus;
  nextReview: string;
  isDue: boolean;
  sourceDomain?: string;
}

export interface DailyReviewPoint {
  day: string;
  count: number;
}

export interface RetentionPoint {
  label: string;
  rate: number;
}

export interface UserPreferences {
  dailyGoal: number;
  preferredAccent: AccentPreference;
  preferredSource: DictionarySource;
  showVietnameseByDefault: boolean;
}
