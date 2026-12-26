# Project Overview — Memora

## Vision

**Memora — Make every word memorable** is an English Vocabulary Learning Platform built to connect *incidental discovery* (looking up words while reading on the web) with *structured long-term retention* (spaced repetition reviews and progress tracking).

## Problem Statement

Learners frequently encounter unfamiliar English words while reading articles, documentation, or videos online. Switching tabs to look up a word breaks reading flow, and words that are never captured or reviewed are quickly forgotten.

## Solution

Memora unifies six core capabilities into a single platform:

1. **Responsive Web Application** — Full vocabulary workspace for desktop and mobile browsers.
2. **Chromium Browser Extension** — Instant in-page word lookup and one-click saving without leaving the current tab.
3. **Dictionary Lookup System** — Definitions, phonetics, audio pronunciation, part of speech, and example sentences.
4. **Personal Vocabulary Library** — Saved words with custom notes, tags, collections, search, and filtering.
5. **Spaced Repetition Learning System (SRS)** — Scheduled active-recall reviews based on user performance ratings.
6. **Learning Statistics** — Streaks, review volume, retention rate, mastery breakdown, and daily progress.

## Target Users

- Intermediate to advanced English learners (EFL/ESL) who read technical or general English online.
- Students preparing for standardized exams (IELTS, TOEFL, etc.).
- Professionals expanding domain-specific English vocabulary.

## Success Criteria (MVP)

- A user can look up an English word from either the website or the browser extension in under a second (cached or fast API).
- Saved words sync reliably between the extension and web app via Supabase.
- Due cards are scheduled accurately by the shared SRS engine and persisted in PostgreSQL.
- Core flows are covered by automated unit tests (Vitest) and end-to-end tests (Playwright).
