-- =============================================================================
-- Memora — Initial Normalized PostgreSQL Schema (Supabase)
-- Migration: 20261226000001_initial_schema.sql
--
-- Tables (11):
--   1. profiles
--   2. vocabulary          (shared normalized dictionary — no per-user duplication)
--   3. user_vocabulary     (user-saved words linked to shared vocabulary)
--   4. collections
--   5. collection_words
--   6. review_cards        (SM-2 / FSRS-ready scheduling state)
--   7. review_logs         (immutable review event history)
--   8. learning_sessions
--   9. daily_activity
--  10. user_settings
--  11. extension_devices
-- =============================================================================

create extension if not exists "pgcrypto";

-- Helper: auto-update updated_at column
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 500),
  timezone text not null default 'UTC' check (char_length(timezone) <= 64),
  native_language text not null default 'en' check (char_length(native_language) <= 16),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. vocabulary (Shared dictionary entries — avoids duplicating per user)
-- -----------------------------------------------------------------------------
create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  word text not null check (char_length(trim(word)) between 1 and 120),
  normalized_word text generated always as (lower(trim(word))) stored,
  language text not null default 'en' check (char_length(language) between 2 and 12),
  phonetic text check (phonetic is null or char_length(phonetic) <= 120),
  audio_url text check (audio_url is null or char_length(audio_url) <= 500),
  part_of_speech text not null default 'other' check (char_length(part_of_speech) <= 40),
  definitions jsonb not null default '[]'::jsonb check (jsonb_typeof(definitions) = 'array'),
  examples jsonb not null default '[]'::jsonb check (jsonb_typeof(examples) = 'array'),
  synonyms jsonb not null default '[]'::jsonb check (jsonb_typeof(synonyms) = 'array'),
  antonyms jsonb not null default '[]'::jsonb check (jsonb_typeof(antonyms) = 'array'),
  source_provider text not null default 'manual' check (char_length(source_provider) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_vocabulary_word_lang_pos unique (normalized_word, language, part_of_speech)
);

create index if not exists idx_vocabulary_normalized_word
  on public.vocabulary (normalized_word);

create trigger trg_vocabulary_updated_at
  before update on public.vocabulary
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. user_vocabulary (User-specific saved word data)
-- -----------------------------------------------------------------------------
create table if not exists public.user_vocabulary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vocabulary_id uuid not null references public.vocabulary(id) on delete restrict,
  custom_meaning text check (custom_meaning is null or char_length(custom_meaning) <= 1000),
  custom_example text check (custom_example is null or char_length(custom_example) <= 1000),
  personal_note text not null default '' check (char_length(personal_note) <= 2000),
  tags text[] not null default '{}'::text[],
  source_url text check (source_url is null or char_length(source_url) <= 1000),
  source_context text check (source_context is null or char_length(source_context) <= 1000),
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_user_vocabulary_user_vocab unique (user_id, vocabulary_id)
);

create index if not exists idx_user_vocabulary_user_created
  on public.user_vocabulary (user_id, created_at desc);

create index if not exists idx_user_vocabulary_tags_gin
  on public.user_vocabulary using gin (tags);

create trigger trg_user_vocabulary_updated_at
  before update on public.user_vocabulary
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. collections
-- -----------------------------------------------------------------------------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 400),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_collections_user_name unique (user_id, name)
);

create index if not exists idx_collections_user_id
  on public.collections (user_id);

create trigger trg_collections_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. collection_words (Many-to-many join between collections and user_vocabulary)
-- -----------------------------------------------------------------------------
create table if not exists public.collection_words (
  collection_id uuid not null references public.collections(id) on delete cascade,
  user_vocabulary_id uuid not null references public.user_vocabulary(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, user_vocabulary_id)
);

create index if not exists idx_collection_words_user_vocab
  on public.collection_words (user_vocabulary_id);

-- -----------------------------------------------------------------------------
-- 6. review_cards (SRS scheduling state — 1:1 with user_vocabulary)
-- -----------------------------------------------------------------------------
create table if not exists public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_vocabulary_id uuid not null references public.user_vocabulary(id) on delete cascade,
  state text not null default 'new'
    check (state in ('new', 'learning', 'review', 'mastered')),
  ease_factor numeric(4, 2) not null default 2.50
    check (ease_factor >= 1.30 and ease_factor <= 4.00),
  interval_days integer not null default 0 check (interval_days >= 0),
  repetitions integer not null default 0 check (repetitions >= 0),
  lapses integer not null default 0 check (lapses >= 0),
  due_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_review_cards_user_vocab unique (user_vocabulary_id)
);

create index if not exists idx_review_cards_user_due
  on public.review_cards (user_id, due_at asc);

create index if not exists idx_review_cards_user_state
  on public.review_cards (user_id, state);

create trigger trg_review_cards_updated_at
  before update on public.review_cards
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. learning_sessions
-- -----------------------------------------------------------------------------
create table if not exists public.learning_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'web' check (source in ('web', 'extension')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  cards_reviewed integer not null default 0 check (cards_reviewed >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  check (ended_at is null or ended_at >= started_at)
);

create index if not exists idx_learning_sessions_user_started
  on public.learning_sessions (user_id, started_at desc);

-- -----------------------------------------------------------------------------
-- 8. review_logs (Immutable review event history)
-- -----------------------------------------------------------------------------
create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_card_id uuid not null references public.review_cards(id) on delete cascade,
  session_id uuid references public.learning_sessions(id) on delete set null,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  previous_interval_days integer not null check (previous_interval_days >= 0),
  next_interval_days integer not null check (next_interval_days >= 0),
  previous_ease_factor numeric(4, 2) not null,
  next_ease_factor numeric(4, 2) not null,
  response_time_ms integer check (response_time_ms is null or response_time_ms >= 0),
  reviewed_at timestamptz not null default now()
);

create index if not exists idx_review_logs_user_reviewed
  on public.review_logs (user_id, reviewed_at desc);

create index if not exists idx_review_logs_card
  on public.review_logs (review_card_id, reviewed_at desc);

-- -----------------------------------------------------------------------------
-- 9. daily_activity (Aggregated daily stats for fast dashboard/heatmap queries)
-- -----------------------------------------------------------------------------
create table if not exists public.daily_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  reviews_count integer not null default 0 check (reviews_count >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  new_words_count integer not null default 0 check (new_words_count >= 0),
  study_seconds integer not null default 0 check (study_seconds >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);

create trigger trg_daily_activity_updated_at
  before update on public.daily_activity
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. user_settings (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_review_goal integer not null default 30
    check (daily_review_goal between 5 and 500),
  daily_new_cards_limit integer not null default 15
    check (daily_new_cards_limit between 1 and 200),
  theme text not null default 'system'
    check (theme in ('light', 'dark', 'system')),
  auto_play_audio boolean not null default false,
  extension_popover_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger trg_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. extension_devices (Registered Chromium extension installs per user)
-- -----------------------------------------------------------------------------
create table if not exists public.extension_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_name text not null check (char_length(trim(device_name)) between 1 and 100),
  browser_name text not null default 'chromium' check (char_length(browser_name) <= 40),
  extension_version text not null default '0.1.0' check (char_length(extension_version) <= 24),
  last_synced_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_extension_devices_user_id
  on public.extension_devices (user_id, last_synced_at desc);

-- -----------------------------------------------------------------------------
-- Trigger: Bootstrap profile + default settings when a new auth user signs up
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- RPC: Record a review atomically (updates review_cards, review_logs, daily_activity)
-- -----------------------------------------------------------------------------
create or replace function public.submit_review_atomic(
  p_review_card_id uuid,
  p_rating text,
  p_next_state text,
  p_next_interval_days integer,
  p_next_ease_factor numeric,
  p_next_repetitions integer,
  p_next_lapses integer,
  p_next_due_at timestamptz,
  p_session_id uuid default null,
  p_response_time_ms integer default null
)
returns public.review_cards
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_card public.review_cards;
  v_updated public.review_cards;
  v_is_correct boolean := p_rating in ('good', 'easy');
begin
  if v_uid is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if p_rating not in ('again', 'hard', 'good', 'easy') then
    raise exception 'Invalid rating' using errcode = '22023';
  end if;

  select * into v_card
  from public.review_cards
  where id = p_review_card_id and user_id = v_uid
  for update;

  if not found then
    raise exception 'Review card not found' using errcode = 'P0002';
  end if;

  update public.review_cards
  set
    state = p_next_state,
    interval_days = p_next_interval_days,
    ease_factor = p_next_ease_factor,
    repetitions = p_next_repetitions,
    lapses = p_next_lapses,
    due_at = p_next_due_at,
    last_reviewed_at = now()
  where id = v_card.id and user_id = v_uid
  returning * into v_updated;

  insert into public.review_logs (
    user_id,
    review_card_id,
    session_id,
    rating,
    previous_interval_days,
    next_interval_days,
    previous_ease_factor,
    next_ease_factor,
    response_time_ms
  ) values (
    v_uid,
    v_card.id,
    p_session_id,
    p_rating,
    v_card.interval_days,
    p_next_interval_days,
    v_card.ease_factor,
    p_next_ease_factor,
    p_response_time_ms
  );

  insert into public.daily_activity (user_id, activity_date, reviews_count, correct_count)
  values (v_uid, current_date, 1, case when v_is_correct then 1 else 0 end)
  on conflict (user_id, activity_date) do update
  set
    reviews_count = public.daily_activity.reviews_count + 1,
    correct_count = public.daily_activity.correct_count + case when v_is_correct then 1 else 0 end;

  if p_session_id is not null then
    update public.learning_sessions
    set
      cards_reviewed = cards_reviewed + 1,
      correct_count = correct_count + case when v_is_correct then 1 else 0 end
    where id = p_session_id and user_id = v_uid;
  end if;

  return v_updated;
end;
$$;
