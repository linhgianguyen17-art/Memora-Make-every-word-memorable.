-- =============================================================================
-- Memora — Row Level Security (RLS) Policies
-- Migration: 20261226000002_rls_policies.sql
--
-- Principle: Users may ONLY read/write their own private learning data.
-- Shared `vocabulary` is readable by authenticated users; mutations are
-- restricted to server-side service_role (or trusted backend routes).
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.vocabulary enable row level security;
alter table public.user_vocabulary enable row level security;
alter table public.collections enable row level security;
alter table public.collection_words enable row level security;
alter table public.review_cards enable row level security;
alter table public.review_logs enable row level security;
alter table public.learning_sessions enable row level security;
alter table public.daily_activity enable row level security;
alter table public.user_settings enable row level security;
alter table public.extension_devices enable row level security;

-- 1. profiles
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. vocabulary (shared dictionary — read-only for clients)
create policy "vocabulary_select_authenticated"
  on public.vocabulary for select
  to authenticated
  using (true);

-- Note: INSERT/UPDATE/DELETE on public.vocabulary are intentionally omitted
-- for anon/authenticated roles. Only service_role (server-side ingestion /
-- dictionary adapter) may mutate shared dictionary entries.

-- 3. user_vocabulary
create policy "user_vocabulary_select_own"
  on public.user_vocabulary for select
  to authenticated
  using (auth.uid() = user_id);

create policy "user_vocabulary_insert_own"
  on public.user_vocabulary for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "user_vocabulary_update_own"
  on public.user_vocabulary for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "user_vocabulary_delete_own"
  on public.user_vocabulary for delete
  to authenticated
  using (auth.uid() = user_id);

-- 4. collections
create policy "collections_select_own"
  on public.collections for select
  to authenticated
  using (auth.uid() = user_id);

create policy "collections_insert_own"
  on public.collections for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "collections_update_own"
  on public.collections for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "collections_delete_own"
  on public.collections for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. collection_words (verify ownership of BOTH collection and saved word)
create policy "collection_words_select_own"
  on public.collection_words for select
  to authenticated
  using (
    exists (
      select 1 from public.collections c
      where c.id = collection_words.collection_id
        and c.user_id = auth.uid()
    )
  );

create policy "collection_words_insert_own"
  on public.collection_words for insert
  to authenticated
  with check (
    exists (
      select 1 from public.collections c
      where c.id = collection_words.collection_id
        and c.user_id = auth.uid()
    )
    and exists (
      select 1 from public.user_vocabulary uv
      where uv.id = collection_words.user_vocabulary_id
        and uv.user_id = auth.uid()
    )
  );

create policy "collection_words_delete_own"
  on public.collection_words for delete
  to authenticated
  using (
    exists (
      select 1 from public.collections c
      where c.id = collection_words.collection_id
        and c.user_id = auth.uid()
    )
  );

-- 6. review_cards (verify card owner AND user_vocabulary owner)
create policy "review_cards_select_own"
  on public.review_cards for select
  to authenticated
  using (auth.uid() = user_id);

create policy "review_cards_insert_own"
  on public.review_cards for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.user_vocabulary uv
      where uv.id = review_cards.user_vocabulary_id
        and uv.user_id = auth.uid()
    )
  );

create policy "review_cards_update_own"
  on public.review_cards for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "review_cards_delete_own"
  on public.review_cards for delete
  to authenticated
  using (auth.uid() = user_id);

-- 7. review_logs (append-only for authenticated users; no client update/delete)
create policy "review_logs_select_own"
  on public.review_logs for select
  to authenticated
  using (auth.uid() = user_id);

create policy "review_logs_insert_own"
  on public.review_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

-- 8. learning_sessions
create policy "learning_sessions_select_own"
  on public.learning_sessions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "learning_sessions_insert_own"
  on public.learning_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "learning_sessions_update_own"
  on public.learning_sessions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 9. daily_activity
create policy "daily_activity_select_own"
  on public.daily_activity for select
  to authenticated
  using (auth.uid() = user_id);

create policy "daily_activity_insert_own"
  on public.daily_activity for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "daily_activity_update_own"
  on public.daily_activity for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 10. user_settings
create policy "user_settings_select_own"
  on public.user_settings for select
  to authenticated
  using (auth.uid() = user_id);

create policy "user_settings_update_own"
  on public.user_settings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 11. extension_devices
create policy "extension_devices_select_own"
  on public.extension_devices for select
  to authenticated
  using (auth.uid() = user_id);

create policy "extension_devices_insert_own"
  on public.extension_devices for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "extension_devices_update_own"
  on public.extension_devices for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "extension_devices_delete_own"
  on public.extension_devices for delete
  to authenticated
  using (auth.uid() = user_id);
