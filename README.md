# Memora — Make Every Word Memorable

Memora is an English Vocabulary Learning Platform combining a responsive web app, a Chromium browser extension, fast dictionary lookup, a personal vocabulary library, a spaced repetition learning system (SRS), and learning statistics.

> **Status:** Initialization phase complete (scaffolding, Git, and core documentation). Application code has not been scaffolded yet.

## Project Structure

```text
Memora/
├── apps/
│   ├── web/            # Next.js + React + TypeScript + Tailwind CSS + shadcn/ui
│   └── extension/      # WXT Chromium browser extension
├── packages/
│   └── shared/         # Shared types, SRS algorithm, validation, and utilities
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── TECH_STACK.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── architecture/
│   │   └── ARCHITECTURE.md
│   ├── development/
│   │   └── DEVELOPMENT_RULES.md
│   ├── brand/          # Brand assets and design guidelines (TBD)
│   ├── security/       # Security policies and RLS notes (TBD)
│   └── testing/        # Testing strategy and E2E specs (TBD)
├── .env.example
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

## Documentation Index

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Technology Stack](docs/TECH_STACK.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Architecture](docs/architecture/ARCHITECTURE.md)
- [Development Rules](docs/development/DEVELOPMENT_RULES.md)
- [Contributing Guide](CONTRIBUTING.md)

## Quick Start (After Workspace Scaffolding)

1. Copy `.env.example` to `.env.local` (and `apps/extension/.env` as needed) and fill in your Supabase credentials.
2. Install dependencies with your chosen workspace manager (recommended: `pnpm`).
3. Start development servers for `apps/web` and `apps/extension`.

> Detailed installation instructions will be finalized when the monorepo workspace (`package.json`, `pnpm-workspace.yaml`) is approved and initialized in Phase 1.
