export type ReviewState = "new" | "learning" | "review" | "mastered";
export type ReviewRating = "again" | "hard" | "good" | "easy";
export type SessionSource = "web" | "extension";
export type ThemePreference = "light" | "dark" | "system";

export interface ProfileRow {
  id: string;
  display_name: string;
  avatar_url: string | null;
  timezone: string;
  native_language: string;
  created_at: string;
  updated_at: string;
}

export interface VocabularyRow {
  id: string;
  word: string;
  normalized_word: string;
  language: string;
  phonetic: string | null;
  audio_url: string | null;
  part_of_speech: string;
  definitions: string[];
  examples: string[];
  synonyms: string[];
  antonyms: string[];
  source_provider: string;
  created_at: string;
  updated_at: string;
}

export interface UserVocabularyRow {
  id: string;
  user_id: string;
  vocabulary_id: string;
  custom_meaning: string | null;
  custom_example: string | null;
  personal_note: string;
  tags: string[];
  source_url: string | null;
  source_context: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface CollectionRow {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CollectionWordRow {
  collection_id: string;
  user_vocabulary_id: string;
  added_at: string;
}

export interface ReviewCardRow {
  id: string;
  user_id: string;
  user_vocabulary_id: string;
  state: ReviewState;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  due_at: string;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewLogRow {
  id: string;
  user_id: string;
  review_card_id: string;
  session_id: string | null;
  rating: ReviewRating;
  previous_interval_days: number;
  next_interval_days: number;
  previous_ease_factor: number;
  next_ease_factor: number;
  response_time_ms: number | null;
  reviewed_at: string;
}

export interface LearningSessionRow {
  id: string;
  user_id: string;
  source: SessionSource;
  started_at: string;
  ended_at: string | null;
  cards_reviewed: number;
  correct_count: number;
}

export interface DailyActivityRow {
  user_id: string;
  activity_date: string;
  reviews_count: number;
  correct_count: number;
  new_words_count: number;
  study_seconds: number;
  updated_at: string;
}

export interface UserSettingsRow {
  user_id: string;
  daily_review_goal: number;
  daily_new_cards_limit: number;
  theme: ThemePreference;
  auto_play_audio: boolean;
  extension_popover_enabled: boolean;
  updated_at: string;
}

export interface ExtensionDeviceRow {
  id: string;
  user_id: string;
  device_name: string;
  browser_name: string;
  extension_version: string;
  last_synced_at: string;
  created_at: string;
}
