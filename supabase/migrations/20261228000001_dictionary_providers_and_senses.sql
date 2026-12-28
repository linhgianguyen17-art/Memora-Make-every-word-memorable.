-- =============================================================================
-- Memora — Incremental Migration: Multi-Provider EN–VI Dictionary & Senses
-- Migration: 20261228000001_dictionary_providers_and_senses.sql
--
-- Non-destructive, strictly additive migration:
--   • Preserves ALL 11 existing tables and user data.
--   • Adds `dictionary_providers` metadata table (licensing & caching policy).
--   • Enhances `vocabulary` with lemma, inflected_forms, UK/US pronunciation,
--     source_entry_id, attribution, and license metadata.
--   • Adds `dictionary_senses` so individual meanings never merge across
--     providers without preserving attribution.
--   • Links `user_vocabulary.selected_sense_id` -> `dictionary_senses(id)`.
--   • Adds optional FSRS scheduling columns to `review_cards` (keeps SM-2 intact).
--   • Enables strict RLS on new tables.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. dictionary_providers (Registry, attribution, licensing & cache rules)
-- -----------------------------------------------------------------------------
create table if not exists public.dictionary_providers (
  id text primary key check (char_length(trim(id)) between 2 and 40),
  display_name text not null check (char_length(display_name) <= 100),
  attribution_text text not null default '' check (char_length(attribution_text) <= 400),
  license_type text not null default 'unverified'
    check (license_type in ('commercial_api', 'open_license', 'internal_seed', 'unverified')),
  allows_persistent_storage boolean not null default false,
  allows_caching_hours integer not null default 0 check (allows_caching_hours >= 0),
  supports_vietnamese boolean not null default false,
  is_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_dictionary_providers_updated_at
  before update on public.dictionary_providers
  for each row execute function public.set_updated_at();

-- Seed provider registry entries as DISABLED / unverified until licensing is confirmed
insert into public.dictionary_providers (
  id, display_name, attribution_text, license_type,
  allows_persistent_storage, allows_caching_hours, supports_vietnamese, is_enabled
)
values
  (
    'cambridge',
    'Cambridge Dictionary',
    'Attribution required per active Cambridge Dictionary API license agreement.',
    'unverified',
    false,
    0,
    true,
    false
  ),
  (
    'oxford',
    'Oxford Dictionaries',
    'Attribution required per active Oxford Dictionaries API license agreement.',
    'unverified',
    false,
    0,
    false,
    false
  ),
  (
    'seed',
    'Internal Development Seed',
    'Illustrative local development entries only (not Cambridge/Oxford verbatim).',
    'internal_seed',
    true,
    0,
    true,
    true
  )
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 2. Enhance public.vocabulary (Additive columns only — no drops/renames)
-- -----------------------------------------------------------------------------
alter table public.vocabulary
  add column if not exists lemma text,
  add column if not exists inflected_forms jsonb not null default '[]'::jsonb,
  add column if not exists phonetic_uk text,
  add column if not exists phonetic_us text,
  add column if not exists audio_url_uk text,
  add column if not exists audio_url_us text,
  add column if not exists source_entry_id text,
  add column if not exists attribution_text text,
  add column if not exists license_metadata jsonb not null default '{}'::jsonb;

create index if not exists idx_vocabulary_lemma
  on public.vocabulary (lower(lemma))
  where lemma is not null;

create index if not exists idx_vocabulary_source_entry
  on public.vocabulary (source_provider, source_entry_id)
  where source_entry_id is not null;

-- -----------------------------------------------------------------------------
-- 3. dictionary_senses (Individual senses separated by provider attribution)
-- -----------------------------------------------------------------------------
create table if not exists public.dictionary_senses (
  id uuid primary key default gen_random_uuid(),
  vocabulary_id uuid not null references public.vocabulary(id) on delete cascade,
  source_provider text not null references public.dictionary_providers(id),
  source_sense_id text,
  sense_order integer not null default 0 check (sense_order >= 0),
  part_of_speech text not null default 'other' check (char_length(part_of_speech) <= 40),
  english_definition text not null check (char_length(trim(english_definition)) >= 1),
  vietnamese_translation text,
  examples jsonb not null default '[]'::jsonb check (jsonb_typeof(examples) = 'array'),
  grammatical_labels text[] not null default '{}'::text[],
  usage_labels text[] not null default '{}'::text[],
  synonyms text[] not null default '{}'::text[],
  antonyms text[] not null default '{}'::text[],
  attribution_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_dictionary_senses_vocab_order
  on public.dictionary_senses (vocabulary_id, source_provider, sense_order asc);

create unique index if not exists uq_dictionary_senses_provider_sense
  on public.dictionary_senses (source_provider, source_sense_id)
  where source_sense_id is not null;

create trigger trg_dictionary_senses_updated_at
  before update on public.dictionary_senses
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Link user_vocabulary to an optional selected sense
-- -----------------------------------------------------------------------------
alter table public.user_vocabulary
  add column if not exists selected_sense_id uuid
    references public.dictionary_senses(id) on delete set null;

create index if not exists idx_user_vocabulary_selected_sense
  on public.user_vocabulary (selected_sense_id)
  where selected_sense_id is not null;

-- -----------------------------------------------------------------------------
-- 5. Prepare review_cards for FSRS alongside existing SM-2 fields
-- -----------------------------------------------------------------------------
alter table public.review_cards
  add column if not exists scheduling_algorithm text not null default 'sm2'
    check (scheduling_algorithm in ('sm2', 'fsrs')),
  add column if not exists fsrs_stability numeric(8, 3) check (fsrs_stability is null or fsrs_stability >= 0),
  add column if not exists fsrs_difficulty numeric(5, 3) check (fsrs_difficulty is null or (fsrs_difficulty >= 1 and fsrs_difficulty <= 10)),
  add column if not exists fsrs_elapsed_days integer check (fsrs_elapsed_days is null or fsrs_elapsed_days >= 0);

-- -----------------------------------------------------------------------------
-- 6. Row Level Security on new tables
-- -----------------------------------------------------------------------------
alter table public.dictionary_providers enable row level security;
alter table public.dictionary_senses enable row level security;

create policy "dictionary_providers_select_authenticated"
  on public.dictionary_providers for select
  to authenticated
  using (true);

create policy "dictionary_senses_select_authenticated"
  on public.dictionary_senses for select
  to authenticated
  using (true);

-- Note: INSERT/UPDATE/DELETE on dictionary_providers and dictionary_senses
-- are intentionally restricted to service_role (server-side licensed ingestion).
