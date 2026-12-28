-- =============================================================================
-- Memora — Incremental Migration: Skypedia Normalized EN–VI Schema
-- Migration: 20261228000002_skypedia_normalized_schema.sql
--
-- Source inspected:
--   https://github.com/skypediacode/english-vietnamese-dictionary/blob/main/schema.sql
--   Actual SQLite tables: words, definitions, word_definitions, pronunciations
--
-- Non-destructive, strictly additive migration:
--   • Preserves ALL existing tables, auth, user data, and SM-2/FSRS review state.
--   • Registers `skypedia` in `dictionary_providers` (CC BY-SA 4.0).
--   • Creates `dictionary_sources`, `dictionary_entries`,
--     `dictionary_pronunciations`, and `dictionary_examples`.
--   • Extends `dictionary_senses` and `user_vocabulary` additively.
--   • Enables strict RLS on every new table (authenticated read-only).
-- =============================================================================

-- 1. Register Skypedia provider (CC BY-SA 4.0)
insert into public.dictionary_providers (
  id, display_name, attribution_text, license_type,
  allows_persistent_storage, allows_caching_hours, supports_vietnamese, is_enabled
)
values (
  'skypedia',
  'Skypedia English–Vietnamese Dictionary',
  'Based on Skypedia (https://github.com/skypediacode/english-vietnamese-dictionary), derived from MinhQND Dictionary, Wiktionary, and other open-source resources. Licensed under CC BY-SA 4.0.',
  'open_license',
  true,
  0,
  true,
  true
)
on conflict (id) do update
set
  display_name = excluded.display_name,
  attribution_text = excluded.attribution_text,
  license_type = excluded.license_type,
  allows_persistent_storage = excluded.allows_persistent_storage,
  supports_vietnamese = excluded.supports_vietnamese,
  is_enabled = excluded.is_enabled;

-- 2. dictionary_sources (Tracks dataset import versions & attribution metadata)
create table if not exists public.dictionary_sources (
  id uuid primary key default gen_random_uuid(),
  provider_id text not null references public.dictionary_providers(id),
  provider_name text not null check (char_length(trim(provider_name)) >= 1),
  source_url text not null check (char_length(source_url) <= 500),
  source_version text not null check (char_length(trim(source_version)) >= 1),
  license text not null check (char_length(trim(license)) >= 1),
  attribution_text text not null,
  record_counts jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  constraint uq_dictionary_sources_provider_version unique (provider_id, source_version)
);

-- 3. dictionary_entries (Normalized headwords mapped from Skypedia `words`)
create table if not exists public.dictionary_entries (
  id uuid primary key default gen_random_uuid(),
  headword text not null check (char_length(trim(headword)) >= 1),
  normalized_headword text generated always as (lower(trim(headword))) stored,
  language_code text not null default 'en' check (char_length(language_code) between 2 and 12),
  lemma text,
  source_id uuid not null references public.dictionary_sources(id) on delete restrict,
  source_entry_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_dictionary_entries_source_entry unique (source_id, source_entry_id)
);

create index if not exists idx_dictionary_entries_norm_headword
  on public.dictionary_entries (normalized_headword);

create index if not exists idx_dictionary_entries_norm_prefix
  on public.dictionary_entries (normalized_headword text_pattern_ops);

create trigger trg_dictionary_entries_updated_at
  before update on public.dictionary_entries
  for each row execute function public.set_updated_at();

-- 4. dictionary_pronunciations (Mapped from Skypedia `pronunciations`)
create table if not exists public.dictionary_pronunciations (
  id uuid primary key default gen_random_uuid(),
  dictionary_entry_id uuid not null references public.dictionary_entries(id) on delete cascade,
  ipa text not null check (char_length(trim(ipa)) >= 1),
  region text,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_dictionary_pronunciations_entry_ipa_region
  on public.dictionary_pronunciations (dictionary_entry_id, ipa, coalesce(region, ''));

create index if not exists idx_dictionary_pronunciations_entry
  on public.dictionary_pronunciations (dictionary_entry_id);

-- 5. Extend dictionary_senses additively (mapped from `definitions` + `word_definitions`)
alter table public.dictionary_senses
  add column if not exists dictionary_entry_id uuid
    references public.dictionary_entries(id) on delete cascade,
  add column if not exists sub_part_of_speech text,
  add column if not exists source_word_definition_id text,
  add column if not exists vietnamese_meaning text;

create index if not exists idx_dictionary_senses_entry_order
  on public.dictionary_senses (dictionary_entry_id, sense_order asc)
  where dictionary_entry_id is not null;

create unique index if not exists uq_dictionary_senses_source_wd
  on public.dictionary_senses (source_provider, source_word_definition_id)
  where source_word_definition_id is not null;

-- 6. dictionary_examples (Mapped from Skypedia `word_definitions.example`)
create table if not exists public.dictionary_examples (
  id uuid primary key default gen_random_uuid(),
  sense_id uuid not null references public.dictionary_senses(id) on delete cascade,
  sentence text not null check (char_length(trim(sentence)) >= 1),
  language_code text not null default 'en' check (char_length(language_code) between 2 and 12),
  created_at timestamptz not null default now()
);

create index if not exists idx_dictionary_examples_sense
  on public.dictionary_examples (sense_id);

-- 7. Link user_vocabulary additively to normalized dictionary_entries
alter table public.user_vocabulary
  add column if not exists dictionary_entry_id uuid
    references public.dictionary_entries(id) on delete set null;

create index if not exists idx_user_vocabulary_dict_entry
  on public.user_vocabulary (dictionary_entry_id)
  where dictionary_entry_id is not null;

-- 8. Row Level Security (read-only for authenticated users; writes via service_role)
alter table public.dictionary_sources enable row level security;
alter table public.dictionary_entries enable row level security;
alter table public.dictionary_pronunciations enable row level security;
alter table public.dictionary_examples enable row level security;

create policy "dictionary_sources_select_authenticated"
  on public.dictionary_sources for select
  to authenticated
  using (true);

create policy "dictionary_entries_select_authenticated"
  on public.dictionary_entries for select
  to authenticated
  using (true);

create policy "dictionary_pronunciations_select_authenticated"
  on public.dictionary_pronunciations for select
  to authenticated
  using (true);

create policy "dictionary_examples_select_authenticated"
  on public.dictionary_examples for select
  to authenticated
  using (true);
