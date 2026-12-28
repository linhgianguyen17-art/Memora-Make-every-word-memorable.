# Skypedia Schema Mapping — Memora

Source schema inspected directly from:
`https://raw.githubusercontent.com/skypediacode/english-vietnamese-dictionary/main/schema.sql`

## Actual Skypedia SQLite 3 Tables

1. `words (id, word, lang_code)` — unique on `(word, lang_code)`
2. `definitions (id, definition, pos, sub_pos, definition_lang)` — unique on `(definition, pos, sub_pos)`
3. `word_definitions (id, word_id, definition_id, example)`
4. `pronunciations (id, word_id, ipa, region)` — unique on `(word_id, ipa, region)`

## Mapping into Memora's Normalized PostgreSQL Schema

Migration: [`supabase/migrations/20261228000002_skypedia_normalized_schema.sql`](../../supabase/migrations/20261228000002_skypedia_normalized_schema.sql)

| Skypedia Source Column | Memora Target Column | Notes |
| :--- | :--- | :--- |
| *(repo metadata)* | `dictionary_sources (provider_id, provider_name, source_url, source_version, license, attribution_text, record_counts, imported_at)` | Records import version & summary |
| `words.id` | `dictionary_entries.source_entry_id` | Stored as text for provider independence |
| `words.word` | `dictionary_entries.headword` | Generated `normalized_headword` for prefix/case-insensitive lookup |
| `words.lang_code` | `dictionary_entries.language_code` | Standardized to `en` for English headwords |
| *(not in source)* | `dictionary_entries.lemma` | Left `NULL` (not fabricated) |
| `pronunciations.ipa` | `dictionary_pronunciations.ipa` | Multiple rows preserved per entry |
| `pronunciations.region` | `dictionary_pronunciations.region` | E.g. `BrE`, `NAmE`, `UK`, `US`, or `NULL` |
| `word_definitions.id` | `dictionary_senses.source_word_definition_id` & `sense_order` | Preserves original source relationship & order |
| `definitions.definition` | `dictionary_senses.vietnamese_meaning` | Preserves exact Vietnamese meaning |
| `definitions.pos` | `dictionary_senses.part_of_speech` | Mapped cleanly (`N`→`noun`, `V`→`verb`, `A`→`adjective`, `E`→`preposition`, etc.) |
| `definitions.sub_pos` | `dictionary_senses.sub_part_of_speech` | Preserved when present |
| `word_definitions.example` | `dictionary_examples.sentence` (`language_code = 'en'`) | Linked to `dictionary_senses.id` |

## Fields NOT Present in Skypedia (Do Not Invent)
- Prerecorded audio file URLs (only IPA text is provided; UI uses labeled browser TTS).
- Synonyms & antonyms lists.
- Dedicated inflection/lemma table.
- Separate English definitions (definitions are Vietnamese translations).

## Migration Safety & Risk Assessment
- **Zero destructive operations:** No `DROP`, `TRUNCATE`, or column renames. All changes use `CREATE TABLE IF NOT EXISTS` and `ADD COLUMN IF NOT EXISTS`.
- **Existing user data:** Preserved completely. `user_vocabulary.dictionary_entry_id` is nullable (`ON DELETE SET NULL`).
- **RLS:** Enabled on all 4 new tables (`authenticated` read-only; mutations restricted to `service_role`).
