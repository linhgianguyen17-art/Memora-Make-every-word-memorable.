# Architecture — Memora

## High-Level System Architecture

Memora uses a **modular monorepo** architecture with two client applications sharing core domain logic and types, backed by **Supabase (Auth + PostgreSQL)**.

```text
┌─────────────────────────┐       ┌─────────────────────────┐
│    Web App (Next.js)    │       │  Extension (WXT / MV3)  │
│  apps/web               │       │  apps/extension         │
│  • App Router / RSC     │       │  • Content Script       │
│  • Library & SRS UI     │       │    (Shadow DOM popover) │
│  • Stats Dashboard      │       │  • Popup & Background   │
│  • Dictionary Route API │       │    Service Worker       │
└────────────┬────────────┘       └────────────┬────────────┘
             │                                 │
             └──────────────┬──────────────────┘
                            │ imports shared logic & types
                   ┌────────▼────────┐
                   │ packages/shared │
                   │ • Domain types  │
                   │ • SRS algorithm │
                   │ • Validators    │
                   │ • API contracts │
                   └────────┬────────┘
                            │ HTTPS / Supabase JS
                   ┌────────▼────────┐
                   │    Supabase     │
                   │ • Auth (JWT)    │
                   │ • PostgreSQL    │
                   │ • RLS Policies  │
                   └────────┬────────┘
                            │ (via Web API Route / adapter)
                   ┌────────▼────────┐
                   │ Dictionary API  │
                   │ (Swappable)     │
                   └─────────────────┘
```

## Directory Layout Rationale

```text
Memora/
├── apps/
│   ├── web/            # Next.js responsive web application + Route Handlers
│   └── extension/      # WXT Chromium Manifest V3 extension
├── packages/
│   └── shared/         # Framework-agnostic TS package (types, SRS, schemas)
└── docs/
    ├── brand/          # Logo, palette, typography, tone of voice
    ├── architecture/   # ADRs, system diagrams, DB schema docs
    ├── security/       # Threat notes, RLS policy docs, secrets policy
    ├── testing/        # Test plans, Vitest/Playwright guidelines
    └── development/    # Coding rules, onboarding, workflows
```

### Why a Monorepo?
- **No duplicated code:** Dictionary types, validation schemas, and SRS scheduling math live once in `packages/shared`.
- **Atomic changes:** Updating a database type or API contract updates both `apps/web` and `apps/extension` in the same PR.
- **Clear boundaries:** `apps/web` owns SSR/API routes; `apps/extension` owns browser-only MV3 concerns; `packages/shared` stays pure TypeScript.

## Key Architectural Decisions (ADRs Summary)

1. **Dictionary Lookup via Adapter Pattern**
   - Define a normalized `DictionaryEntry` interface in `packages/shared`.
   - Call external dictionary providers behind a server-side Route Handler in `apps/web` with caching. This avoids CORS issues, protects future API keys, and allows swapping providers cleanly.

2. **Shadow DOM Isolation in Browser Extension**
   - Content-script popovers mount inside a Shadow DOM root so host-page CSS never breaks Memora's UI and Memora's Tailwind styles never leak onto the host page.

3. **Pure Deterministic SRS Engine**
   - Implement scheduling (SM-2 baseline) as a pure function in `packages/shared` taking `(cardState, rating, now)` -> `nextCardState`.
   - Easy to unit test with Vitest and straightforward to swap/upgrade to FSRS later without rewriting UI or DB queries.

4. **Strict Supabase RLS & Zero Client Secrets**
   - Only `NEXT_PUBLIC_*` / `WXT_*` anon keys appear in client bundles.
   - All user-owned tables enforce PostgreSQL Row Level Security (`auth.uid() = user_id`).
   - `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only.

5. **Planned Core Data Model (Phase 2)**
   - `profiles` — user preferences, daily goal, timezone.
   - `dictionary_cache` — cached normalized dictionary lookups by word.
   - `collections` — user-defined word groups/decks.
   - `user_words` — saved word, personal note, source URL, context sentence, SRS fields (`state`, `ease_factor`, `interval_days`, `repetitions`, `lapses`, `due_at`).
   - `tags` & `user_word_tags` — many-to-many tagging.
   - `review_logs` — immutable review history for retention & streak statistics.
