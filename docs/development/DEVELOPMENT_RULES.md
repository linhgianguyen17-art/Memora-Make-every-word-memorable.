# AI & Team Development Rules — Memora

These rules apply to all contributors and AI coding agents working in this repository.

## Core Rules

1. **Never modify unrelated files without justification.** Keep every change strictly scoped to the current task.
2. **Never delete existing work without approval.** Ask explicitly before removing files, migrations, or user code.
3. **Explain major architectural decisions.** Document trade-offs and update `docs/architecture/ARCHITECTURE.md` (or add ADRs) when making structural choices.
4. **Use TypeScript.** Enable `strict: true`; avoid `any` and unsafe type assertions.
5. **Avoid duplicated code.** Place shared types, validation schemas, constants, and SRS logic in `packages/shared`.
6. **Never expose secrets.** Never commit `.env` files, API keys, tokens, or `SUPABASE_SERVICE_ROLE_KEY`. Never bundle server secrets into `apps/web` client components or `apps/extension`.
7. **Use environment variables.** Document every new variable in `.env.example` with a safe placeholder value.
8. **Maintain clear documentation.** Update docs whenever setup steps, architecture, schemas, or commands change.
9. **Run validation after implementation.** Run relevant type-check, lint, test, and build commands after code changes.
10. **Report errors honestly.** Never hide failing checks, skipped tests, or environment blockers. State clearly what passed, what failed, and what was not run.

## Engineering Conventions

- **Branching:** Branch off `main` using `feat/`, `fix/`, `docs/`, or `chore/` prefixes.
- **Commits:** Use concise Conventional Commits (e.g., `docs: initialize Memora docs`).
- **Database:** Every user-data table must include RLS policies before shipping.
- **Dependencies:** Do not add packages without a clear need; prefer native APIs and existing stack tools.
- **Security:** Validate all external API responses and user inputs at system boundaries.
