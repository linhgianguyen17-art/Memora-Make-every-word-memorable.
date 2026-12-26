# API Documentation — Memora

All backend endpoints are Next.js App Router Route Handlers under `apps/web/src/app/api/`.
Responses are JSON. Errors use safe, generic messages without leaking internal stack traces or SQL details.

## Authentication Flows

| Method | Endpoint | Rate Limit | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | 5 / min / IP | Public | Register with email, password (`≥ 8` chars), optional `displayName`. Sends verification email when Supabase email confirmation is enabled. |
| `POST` | `/api/auth/login` | 10 / min / IP | Public | Sign in with email & password. Sets HTTP-only session cookies via `@supabase/ssr`. Returns generic `401` on failure to prevent account enumeration. |
| `POST` | `/api/auth/logout` | — | Session | Clears authenticated session cookies via `supabase.auth.signOut()`. |
| `GET` | `/api/auth/verify` | — | Public | PKCE / email verification callback (`?code=...&next=/...`). Rejects open redirects by enforcing relative paths. |
| `POST` | `/api/auth/recover` | 3 / min / IP | Public | Sends password recovery email. Always returns generic success response to prevent email enumeration. |
| `POST` | `/api/auth/reset` | — | Required | Updates password for the authenticated recovery session. |

## Profile & Settings

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Required | Fetch current user's `profiles` row. |
| `PATCH` | `/api/profile` | Required | Update `displayName`, `avatarUrl`, `timezone`, or `nativeLanguage`. |
| `GET` | `/api/settings` | Required | Fetch current user's `user_settings` row. |
| `PATCH` | `/api/settings` | Required | Update `dailyReviewGoal`, `dailyNewCardsLimit`, `theme`, `autoPlayAudio`, `extensionPopoverEnabled`. |

## Vocabulary & Collections

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/vocabulary?archived=false` | Required | List user's saved words joined with shared `vocabulary` and `review_cards`. |
| `POST` | `/api/vocabulary` | Required | Save a shared `vocabularyId` into `user_vocabulary`, auto-create initial `review_cards` row, and optionally link a `collectionId`. |
| `GET` | `/api/vocabulary/[id]` | Required | Fetch single saved word owned by the authenticated user. |
| `PATCH` | `/api/vocabulary/[id]` | Required | Update notes, custom meaning/example, tags, or archive status. |
| `DELETE` | `/api/vocabulary/[id]` | Required | Delete saved word (cascades `review_cards` and `collection_words`). |
| `GET` | `/api/collections` | Required | List user's collections with saved word counts. |
| `POST` | `/api/collections` | Required | Create a new collection (unique name per user). |
| `POST` | `/api/collections/[id]/words` | Required | Link a `userVocabularyId` to collection `[id]` (RLS verifies ownership of both). |
| `DELETE` | `/api/collections/[id]/words?userVocabularyId=...` | Required | Remove a word from a collection. |

## Reviews & Statistics

| Method | Endpoint | Rate Limit | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/reviews/due?limit=20` | — | Required | Return due `review_cards` (`due_at <= now()`) ordered oldest-first. |
| `POST` | `/api/reviews/submit` | 60 / min / IP | Required | Validate rating (`again`, `hard`, `good`, `easy`), compute SM-2 schedule server-side, and persist atomically via `submit_review_atomic` RPC. |
| `GET` | `/api/statistics?days=30` | — | Required | Return mastery breakdown, due count, total reviews, accuracy, and daily activity series (`7`, `30`, or `90` days). |

## Extension Devices

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/extension/devices` | Required | List registered Chromium extension devices. |
| `POST` | `/api/extension/devices` | Required | Register a browser extension install. |
| `DELETE` | `/api/extension/devices?id=...` | Required | Remove a registered device owned by the user. |

## Standard Error Responses

| Status | Meaning |
| :--- | :--- |
| `400` | Validation error (`{ error: "Validation failed.", details: { field: [...] } }`) |
| `401` | Unauthenticated (`{ error: "Authentication required." }`) |
| `404` | Resource not found (or not owned by user) |
| `409` | Conflict / duplicate entry |
| `429` | Rate limit exceeded (`Retry-After` header included) |
| `500` | Safe generic server error |
