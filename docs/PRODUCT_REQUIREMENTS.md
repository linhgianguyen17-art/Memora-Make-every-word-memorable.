# Product Requirements Document (PRD) — Memora

## Scope

This document defines the functional and non-functional requirements for the initial release (MVP) and future enhancements of Memora.

## Core Functional Requirements

### 1. Authentication & User Account
- Users can sign up, sign in, and sign out via Supabase Auth (email/password; OAuth optional later).
- Authentication state syncs smoothly between the web app and the Chromium browser extension.
- Each user's vocabulary library, reviews, and statistics are strictly isolated using PostgreSQL Row Level Security (RLS).

### 2. Dictionary Lookup System
- Search for any English word from the web app or browser extension.
- Display: word, phonetic transcription (IPA), audio pronunciation (when available), part of speech, definitions, example sentences, synonyms/antonyms (when available).
- Support caching lookup results to reduce latency and external API usage.
- Handle missing words and network errors gracefully with clear user feedback.

### 3. Chromium Browser Extension (WXT)
- Highlight/select text on any webpage to trigger quick lookup.
- Show a compact, non-intrusive popup/popover with definition and pronunciation.
- One-click **Save to Memora** action (captures source URL/context sentence when available).
- Toolbar popup showing quick search, daily due review count, and link to the web app.
- Gracefully handle unauthenticated state by prompting the user to sign in.

### 4. Personal Vocabulary Library
- View, search, filter (by status, tag, deck/collection, due state), and sort saved words.
- Edit personal notes, example sentences, tags, and collections.
- Delete or archive words (with confirmation where destructive).
- Display SRS state (New, Learning, Review, Mastered) and next review date.

### 5. Spaced Repetition Learning System (SRS)
- Interactive flashcard review session for due and new words.
- Front: word (+ optional context sentence/audio); Back: definition, phonetic, examples, personal notes.
- Rating scale: **Again**, **Hard**, **Good**, **Easy**.
- Shared deterministic scheduling algorithm (SM-2 baseline, structured so FSRS can be adopted later).
- Daily review queue limits (configurable per user).

### 6. Learning Statistics
- Daily review streak and today's review count / goal progress.
- Total words saved grouped by mastery stage.
- Review accuracy / retention trend over time (7-day / 30-day view).
- Activity history (heatmap or daily bar chart).

## Non-Functional Requirements

- **Responsiveness:** Web UI works smoothly across mobile, tablet, and desktop viewports.
- **Performance:** Fast dictionary lookups, minimal extension content-script footprint (no host-page CSS leakage via Shadow DOM).
- **Security:** Strict RLS on all user tables; no service-role keys in client/extension bundles; all inputs validated.
- **Accessibility:** Keyboard navigation for flashcard reviews and semantic HTML/ARIA labels.
- **Maintainability:** TypeScript strict mode across all packages; shared domain logic in `packages/shared`.

## Out of Scope for MVP

- Native iOS/Android apps.
- Offline-first conflict resolution (basic caching is fine).
- Social/community shared decks and leaderboards.
- AI-generated quizzes or long-form writing feedback.
- Multi-language UI localization (English UI first, i18n-ready structure later).
