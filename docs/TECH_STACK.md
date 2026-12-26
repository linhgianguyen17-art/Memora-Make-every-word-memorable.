# Technology Stack — Memora

## Selected Stack

All packages should use stable, compatible versions pinned in a lockfile once workspace installation begins.

| Layer | Technology | Role & Justification |
| :--- | :--- | :--- |
| **Web Framework** | **Next.js** (App Router) | SSR/RSC support, routing, API routes/Route Handlers, strong TypeScript DX. |
| **UI Library** | **React** | Shared mental model across web app and browser extension. |
| **Language** | **TypeScript** (`strict: true`) | End-to-end type safety across web, extension, and shared domain logic. |
| **Styling** | **Tailwind CSS** | Utility-first styling, responsive layouts, consistent design tokens. |
| **UI Components** | **shadcn/ui** | Accessible, composable Radix-based components owned directly in the repo. |
| **Browser Extension** | **WXT** | Modern Manifest V3 Chromium extension framework with Vite HMR, TypeScript, and Shadow DOM content script support. |
| **Backend / Auth / DB** | **Supabase** | Managed Auth, PostgreSQL, REST/RPC APIs, and Row Level Security (RLS). |
| **Database** | **PostgreSQL** | Relational integrity for words, user libraries, review logs, and statistics. |
| **Unit / Integration Tests** | **Vitest** | Fast TS-native test runner for SRS math, validation, and utilities. |
| **E2E Tests** | **Playwright** | Reliable cross-browser testing for web app flows (and Chromium extension checks). |
| **Source Control & CI** | **Git / GitHub** | Version control, pull requests, and future GitHub Actions CI checks. |

## Monorepo / Package Management Recommendation

- **Recommended:** `pnpm` workspaces (`apps/*`, `packages/*`) — fast installs, strict dependency isolation, low disk overhead.
- **Alternative (zero extra installs):** `npm` workspaces — already available via `npm.cmd` (`11.21.3`).

## Environment Notes & Compatibility Risks

- **Node.js `v26.15.0` detected locally:** This is a very recent release. When scaffolding Phase 1, verify compatibility with Next.js, WXT, Tailwind, and Playwright. If native/tooling incompatibilities occur, switch to a current Node LTS release (e.g., Node 22 or 24 via `nvm-windows` or Volta).
- **PowerShell Execution Policy:** `npm.ps1` is blocked locally (`Undefined` policy defaults to `Restricted`). Either use `npm.cmd` or enable `RemoteSigned` for the current user (`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).
- **Docker daemon:** Docker `29.10.2` is installed, but the engine is not running. Start Docker Desktop only if running local Supabase (`supabase start`). Using a hosted Supabase dev project avoids needing Docker locally.
- **Chromium Browser:** Microsoft Edge (Chromium) is installed; Chrome is not installed in standard paths. Playwright downloads its own managed Chromium binary during setup.

## Dependency Discipline

- Do not install unnecessary packages.
- Prefer built-in Web/Node APIs and shadcn/ui primitives before adding third-party libraries.
- Keep `packages/shared` dependency-light (pure TypeScript + validation schema library like `zod` only when needed).
