# Database Schema — Memora (Supabase / PostgreSQL)

Migrations live in:
- [`supabase/migrations/20261226000001_initial_schema.sql`](../../supabase/migrations/20261226000001_initial_schema.sql)
- [`supabase/migrations/20261226000002_rls_policies.sql`](../../supabase/migrations/20261226000002_rls_policies.sql)
- [`supabase/seed.sql`](../../supabase/seed.sql) (shared dictionary demo seed only — no credentials)

## Normalization Design

Shared dictionary entries live **once** in `public.vocabulary` (keyed uniquely on `(normalized_word, language, part_of_speech)`). Each user's personal notes, tags, custom meanings, context sentences, and SRS scheduling live in `public.user_vocabulary` and `public.review_cards` referencing `vocabulary.id`. Definitions are never duplicated across users.

## Entity-Relationship Diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1"
  AUTH_USERS ||--|| USER_SETTINGS : "1:1"
  AUTH_USERS ||--o{ USER_VOCABULARY : "saves"
  AUTH_USERS ||--o{ COLLECTIONS : "owns"
  AUTH_USERS ||--o{ REVIEW_CARDS : "schedules"
  AUTH_USERS ||--o{ LEARNING_SESSIONS : "starts"
  AUTH_USERS ||--o{ REVIEW_LOGS : "records"
  AUTH_USERS ||--o{ DAILY_ACTIVITY : "aggregates"
  AUTH_USERS ||--o{ EXTENSION_DEVICES : "registers"

  VOCABULARY ||--o{ USER_VOCABULARY : "referenced by"
  USER_VOCABULARY ||--|| REVIEW_CARDS : "1:1 SRS card"
  COLLECTIONS ||--o{ COLLECTION_WORDS : "contains"
  USER_VOCABULARY ||--o{ COLLECTION_WORDS : "grouped in"
  REVIEW_CARDS ||--o{ REVIEW_LOGS : "history"
  LEARNING_SESSIONS ||--o{ REVIEW_LOGS : "groups"
```

## Table Summary (11 Tables)

| # | Table | Primary Key | Ownership / Scope | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `profiles` | `id` (FK `auth.users`) | Owner (`id = auth.uid()`) | Display name, avatar, timezone, native language. |
| 2 | `vocabulary` | `id` (UUID) | Shared (read-only to clients) | Normalized dictionary entries, phonetics, definitions, examples. |
| 3 | `user_vocabulary` | `id` (UUID) | Owner (`user_id`) | Personal notes, tags, custom meaning, source URL & context. |
| 4 | `collections` | `id` (UUID) | Owner (`user_id`) | User-defined decks/collections (unique name per user). |
| 5 | `collection_words` | `(collection_id, user_vocabulary_id)` | Owner (both FKs verified) | Many-to-many join between collections and saved words. |
| 6 | `review_cards` | `id` (UUID) | Owner (`user_id`) | SRS state (`new`, `learning`, `review`, `mastered`), ease, interval, `due_at`. |
| 7 | `review_logs` | `id` (UUID) | Owner (`user_id`) | Immutable append-only review history per rating event. |
| 8 | `learning_sessions` | `id` (UUID) | Owner (`user_id`) | Web/extension study session duration and totals. |
| 9 | `daily_activity` | `(user_id, activity_date)` | Owner (`user_id`) | Pre-aggregated daily stats for fast dashboard & heatmap queries. |
| 10 | `user_settings` | `user_id` (FK `auth.users`) | Owner (`user_id`) | Daily review goal, new card limit, theme, audio & extension prefs. |
| 11 | `extension_devices` | `id` (UUID) | Owner (`user_id`) | Registered Chromium extension installs and sync timestamps. |

## Database Functions & Triggers

- **`public.set_updated_at()`** — Keeps `updated_at` current on mutable tables.
- **`public.handle_new_user()`** — Automatically provisions `profiles` and `user_settings` rows when a user registers in `auth.users`.
- **`public.submit_review_atomic(...)`** — Atomically updates `review_cards`, appends to `review_logs`, upserts `daily_activity`, and increments `learning_sessions` counters inside a single PostgreSQL transaction.
