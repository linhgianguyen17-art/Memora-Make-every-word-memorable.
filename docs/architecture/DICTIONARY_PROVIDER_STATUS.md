# Dictionary Provider Status — Memora

Last verified: `2026-12-28`

## Active Provider: Skypedia English–Vietnamese Dictionary

| Attribute | Status |
| :--- | :--- |
| **Provider ID** | `skypedia` |
| **Repository** | https://github.com/skypediacode/english-vietnamese-dictionary |
| **Commit SHA** | `7134a5617ec58561de8dc3f71baaa79d3a5c50cb` (`2026-12-27T01:50:19Z`) |
| **Database downloaded** | **Yes** — `data/skypedia/dictionary_en_vi.db` (`50,929,664` bytes, gitignored) |
| **License** | `CC BY-SA 4.0` (verified from repo `LICENSE` & `ATTRIBUTION.md`) |
| **Read-only importer verified** | **Yes** — `scripts/import-skypedia.mjs --dry-run` passed (`0` invalid words, `0` orphaned links) |
| **Live read-only API serving** | **Yes** — `SkypediaSqliteProvider` powers `/api/dictionary/lookup`, `/search`, `/word/[word]`, and `/metadata` |
| **Real DB integration tests** | **Yes** — `skypedia-sqlite.integration.test.ts` (5 / 5 passed in `316ms`) |
| **Supabase PostgreSQL import** | Pending live dev Supabase project (`20261228000002_skypedia_normalized_schema.sql` ready) |

## Verified Record Counts (Read Directly from `dictionary_en_vi.db`)

| Source Table | Verified Count |
| :--- | ---: |
| `words` | `121,099` |
| `definitions` | `178,159` |
| `word_definitions` (senses + examples) | `196,154` |
| `pronunciations` (IPA + region) | `122,959` |
| Invalid / empty headwords | `0` |
| Orphaned links | `0` |

## Supported vs Missing Fields

| Field | Available in Skypedia? | Notes |
| :--- | :--- | :--- |
| English headword | **Yes** | `words.word` |
| Language code | **Yes** | `words.lang_code` |
| Vietnamese meaning | **Yes** | `definitions.definition` |
| Part of speech & sub-POS | **Yes** | `definitions.pos`, `definitions.sub_pos` |
| Example sentence | **Yes** | `word_definitions.example` |
| IPA & region | **Yes** | `pronunciations.ipa`, `pronunciations.region` |
| Prerecorded audio files | **No** | Not in dataset; UI uses clearly labeled browser Web Speech TTS |
| Synonyms / Antonyms | **No** | Not in dataset |
| Inflection / lemma table | **No** | Not in dataset |

## License Compliance Checklist
- [x] Verified `LICENSE` and `ATTRIBUTION.md` directly from Skypedia repo.
- [x] Created [`docs/legal/SKYPEDIA_ATTRIBUTION.md`](../legal/SKYPEDIA_ATTRIBUTION.md) preserving upstream credits.
- [x] User-visible attribution (`SourceBadge` & `AttributionCard`) linking to repo and CC BY-SA 4.0 license.
- [x] Downloaded `.db` binary excluded from Git (`.gitignore`).
- [x] Application code licensing kept separate from dictionary data licensing.

## Remaining Work
1. Connect the frontend `/dictionary` results view directly to render live normalized entries returned by `/api/dictionary/lookup` (removing the mock fallback notice when `status === "ok"`).
2. Connect a dev Supabase project, apply all 4 SQL migrations, and run batched PostgreSQL upsert from `dictionary_en_vi.db` when deploying to serverless/cloud hosting (where local SQLite files are not ideal for multi-instance scaling).
