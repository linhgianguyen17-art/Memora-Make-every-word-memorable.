# Contributing to Memora

Thank you for contributing to Memora. Please read [Development Rules](docs/development/DEVELOPMENT_RULES.md) before making changes.

## Workflow

1. Create a feature branch from `main`:
   - `feat/<short-description>` for new features
   - `fix/<short-description>` for bug fixes
   - `docs/<short-description>` for documentation updates
   - `chore/<short-description>` for tooling/config changes
2. Keep commits focused, atomic, and written in imperative mood using Conventional Commits (e.g., `docs: add initial architecture proposal`).
3. Never commit `.env` files, API keys, service-role keys, or credentials.
4. Ensure TypeScript type-checking, linting, and relevant tests pass before opening a pull request.
5. Update documentation whenever architecture, environment variables, or public APIs change.

## Pull Request Checklist

- [ ] Scope is limited to the stated task (no unrelated file edits).
- [ ] New or changed behavior includes appropriate unit or E2E tests.
- [ ] No secrets or sensitive data are included in the diff.
- [ ] Validation commands executed and results reported honestly.
- [ ] Documentation updated if needed.
