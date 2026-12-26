import type { ReviewRating, ReviewState } from "@/types/database";

export interface SrsCardInput {
  state: ReviewState;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}

export interface SrsCardResult {
  state: ReviewState;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
}

const MIN_EASE_FACTOR = 1.3;
const MAX_EASE_FACTOR = 4.0;
const MASTERED_INTERVAL_DAYS = 21;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_MINUTE = 60 * 1000;

function clampEase(value: number): number {
  const clamped = Math.max(MIN_EASE_FACTOR, Math.min(MAX_EASE_FACTOR, value));
  return Math.round(clamped * 100) / 100;
}

/**
 * Pure deterministic SM-2 spaced repetition scheduler.
 * Safe to unit-test and designed to be swapped for FSRS later.
 */
export function scheduleReview(
  card: SrsCardInput,
  rating: ReviewRating,
  now: Date = new Date()
): SrsCardResult {
  let easeFactor = card.easeFactor;
  let intervalDays = card.intervalDays;
  let repetitions = card.repetitions;
  let lapses = card.lapses;

  if (rating === "again") {
    repetitions = 0;
    lapses += 1;
    intervalDays = 0;
    easeFactor = clampEase(easeFactor - 0.2);

    return {
      state: "learning",
      easeFactor,
      intervalDays,
      repetitions,
      lapses,
      dueAt: new Date(now.getTime() + 10 * MS_PER_MINUTE).toISOString(),
    };
  }

  if (rating === "hard") {
    easeFactor = clampEase(easeFactor - 0.15);
    intervalDays = repetitions === 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    repetitions += 1;
  } else if (rating === "good") {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;
  } else {
    // easy
    easeFactor = clampEase(easeFactor + 0.15);
    if (repetitions === 0) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    repetitions += 1;
  }

  const state: ReviewState =
    intervalDays >= MASTERED_INTERVAL_DAYS
      ? "mastered"
      : intervalDays >= 3
        ? "review"
        : "learning";

  return {
    state,
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    dueAt: new Date(now.getTime() + intervalDays * MS_PER_DAY).toISOString(),
  };
}
