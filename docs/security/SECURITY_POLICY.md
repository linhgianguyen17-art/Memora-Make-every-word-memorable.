# Security Policy — Memora Backend & Database

## 1. Secrets & Key Handling
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are safe for client bundles **only** because Row Level Security (RLS) is enabled on every table.
- `SUPABASE_SERVICE_ROLE_KEY` must **never** be referenced in client components, browser extensions, or committed to Git.
- Never use production credentials in local development or automated tests.

## 2. Row Level Security (RLS) Matrix

All 11 tables in `public` have RLS enabled (`20261226000002_rls_policies.sql`).

| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | Own (`auth.uid() = id`) | Trigger only | Own | Cascade from `auth.users` |
| `vocabulary` | Any authenticated | `service_role` only | `service_role` only | `service_role` only |
| `user_vocabulary` | Own (`auth.uid() = user_id`) | Own | Own | Own |
| `collections` | Own | Own | Own | Own |
| `collection_words` | Own collection | Own collection **AND** own word | — | Own collection |
| `review_cards` | Own | Own **AND** own word | Own | Own |
| `review_logs` | Own | Own (append-only) | Denied | Denied |
| `learning_sessions` | Own | Own | Own | Cascade |
| `daily_activity` | Own | Own | Own | Cascade |
| `user_settings` | Own | Trigger only | Own | Cascade |
| `extension_devices` | Own | Own | Own | Own |

## 3. Authentication & Session Security
- `src/proxy.ts` refreshes Supabase Auth cookies on requests using `supabase.auth.getUser()` (revalidating the JWT against Supabase rather than trusting unverified cookie payloads).
- Email verification callback (`/api/auth/verify`) validates redirect destinations to prevent open-redirect vulnerabilities.
- Login and password recovery return generic responses to reduce account/email enumeration risk.

## 4. Input Validation & Safe Errors
- Every mutating API route validates JSON payloads with **Zod** (`src/lib/validation/schemas.ts`) before touching Supabase.
- `src/lib/security/errors.ts` returns sanitized error messages and logs diagnostic details server-side only.

## 5. Rate Limiting
- Sensitive endpoints (`auth/register`, `auth/login`, `auth/recover`, `reviews/submit`) are guarded by a sliding-window rate limiter (`src/lib/security/rate-limit.ts`) returning HTTP `429` with `Retry-After`.
- **Production Note:** The current limiter uses in-memory storage (suitable for single-instance/dev). Swap its backing store to Redis / Upstash before scaling to multiple serverless/container instances.
