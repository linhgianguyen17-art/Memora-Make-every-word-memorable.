# Development Roadmap — Memora

## Phase 0: Project Initialization *(Current — Complete)*
- Inspect development environment and existing repository.
- Initialize Git repository (`main` branch).
- Create base monorepo directory structure (`apps/`, `packages/`, `docs/`).
- Write foundational documentation and `.env.example` / `.gitignore`.
- **Gate:** User review and approval before installing packages or writing app code.

## Phase 1: Workspace & Tooling Foundation
- Configure workspace root (`package.json`, `pnpm-workspace.yaml` or npm workspaces, base `tsconfig.json`).
- Scaffold `apps/web` (Next.js, TypeScript, Tailwind CSS, shadcn/ui).
- Scaffold `apps/extension` (WXT, React, TypeScript, Tailwind CSS).
- Scaffold `packages/shared` (types, constants, SRS algorithm skeleton).
- Configure linting, formatting, Vitest, and Playwright baseline.
- Verify clean type-check, build, and smoke test.

## Phase 2: Database & Authentication (Supabase)
- Design PostgreSQL schema (profiles, dictionary_cache, user_words, collections, word_tags, review_logs, daily_stats view/queries).
- Implement Row Level Security (RLS) policies and database migrations.
- Generate TypeScript database types into `packages/shared`.
- Implement Auth flows in `apps/web` and session sync/bridge for `apps/extension`.

## Phase 3: Dictionary Lookup System
- Define normalized dictionary entry schema in `packages/shared`.
- Implement server-side lookup handler with caching strategy (e.g., `dictionaryapi.dev` behind an adapter interface so providers can be swapped).
- Build search and entry display UI in `apps/web` (including pronunciation audio).
- Build selection popover and popup quick-search in `apps/extension` (Shadow DOM isolated).

## Phase 4: Personal Vocabulary Library
- CRUD operations for saved words, notes, tags, and collections.
- Search, filter, sort, and pagination in `apps/web`.
- One-click **Save to Memora** with source URL/context sentence in `apps/extension`.

## Phase 5: Spaced Repetition System (SRS)
- Implement and unit-test SM-2 scheduling engine in `packages/shared` (Vitest).
- Build interactive flashcard review session in `apps/web` (keyboard shortcuts + mobile friendly).
- Persist review logs and update card schedule atomically in Supabase/PostgreSQL.
- Expose due review count badge in `apps/extension`.

## Phase 6: Learning Statistics & Polish
- Build dashboard metrics (streak, daily progress, mastery breakdown, retention chart).
- Accessibility audit, responsive polish, error/loading states.
- Add Playwright E2E tests for core user journeys.
- Set up GitHub Actions CI (type-check, lint, Vitest, build).
