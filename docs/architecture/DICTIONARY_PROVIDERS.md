# Dictionary Provider Architecture — Memora

## Incremental Migration Summary

Migration: [`supabase/migrations/20261228000001_dictionary_providers_and_senses.sql`](../../supabase/migrations/20261228000001_dictionary_providers_and_senses.sql)

This migration is **strictly additive** (zero drops, zero renames, zero data overwrites):
1. **Added `public.dictionary_providers`** — Registry tracking `license_type`, `allows_persistent_storage`, `allows_caching_hours`, `supports_vietnamese`, `attribution_text`, and `is_enabled`. Both `cambridge` and `oxford` default to `unverified` and `is_enabled = false`.
2. **Extended `public.vocabulary`** — Added `lemma`, `inflected_forms`, `phonetic_uk`, `phonetic_us`, `audio_url_uk`, `audio_url_us`, `source_entry_id`, `attribution_text`, and `license_metadata`.
3. **Added `public.dictionary_senses`** — Stores individual meanings separately per provider (`english_definition`, `vietnamese_translation`, `examples`, `grammatical_labels`, `usage_labels`, `synonyms`, `antonyms`, `attribution_text`). Meanings from different providers are never merged silently.
4. **Extended `public.user_vocabulary`** — Added optional `selected_sense_id` FK referencing `dictionary_senses(id) ON DELETE SET NULL`.
5. **Extended `public.review_cards`** — Added optional FSRS columns (`scheduling_algorithm`, `fsrs_stability`, `fsrs_difficulty`, `fsrs_elapsed_days`) while preserving existing SM-2 scheduling intact.
6. **Row Level Security** — Enabled on `dictionary_providers` and `dictionary_senses`: read-only for `authenticated`, writes restricted to `service_role`.

## Migration Risks & Safety Assessment

- **Destructive changes:** None. All operations use `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, and `ON CONFLICT DO NOTHING`.
- **Locking risk:** On very large existing tables, `ALTER TABLE ... ADD COLUMN` with constant defaults is instant metadata-only in modern PostgreSQL (11+). Index creation is safe on dev/small tables; consider `CREATE INDEX CONCURRENTLY` for high-traffic production rollouts.
- **Licensing risk:** Do **not** flip `is_enabled = true` or `allows_persistent_storage = true` for `cambridge` or `oxford` until active API licensing terms are verified and documented.

## Provider Abstraction (`apps/web/src/lib/dictionary/`)

- `types.ts` — Common `DictionaryProviderAdapter` interface + Zod schemas (`normalizedEntrySchema`, `normalizedSenseSchema`).
- `cambridge-adapter.ts` — Reads server-only `CAMBRIDGE_API_KEY` & `CAMBRIDGE_API_BASE_URL`. Returns `status: "not_configured"` when unset.
- `oxford-adapter.ts` — Reads server-only `OXFORD_APP_ID`, `OXFORD_APP_KEY`, & `OXFORD_API_BASE_URL`. Returns `status: "not_configured"` when unset.
- `service.ts` — Concurrent orchestrator (`Promise.allSettled`) preserving per-provider status, license metadata, and sense attribution.

## API Contract

### `GET /api/dictionary/lookup?q=<word>&provider=all|cambridge|oxford&language=en`
- Rate limit: **30 requests / minute / IP** (returns HTTP `429` with `Retry-After`).
- Validates query parameters with Zod (`400` on invalid/empty input).
- Returns:
```json
{
  "query": "ephemeral",
  "providers": [
    {
      "provider": "cambridge",
      "status": "not_configured",
      "entries": [],
      "license": {
        "licenseType": "unverified",
        "allowsPersistentStorage": false,
        "allowsCachingHours": 0,
        "supportsVietnamese": true,
        "attributionText": "Attribution required per active Cambridge Dictionary API license agreement."
      },
      "message": "Cambridge Dictionary API credentials/licensing are not configured."
    }
  ]
}
```
