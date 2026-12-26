export type VocabularyStatus = "new" | "learning" | "review" | "mastered";

export type ReviewRating = "again" | "hard" | "good" | "easy";

export interface DictionaryEntry {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definitions: string[];
  example: string;
  synonyms: string[];
  antonyms?: string[];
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
