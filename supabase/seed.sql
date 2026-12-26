-- =============================================================================
-- Memora — Development Seed Data (Shared Dictionary Only)
-- Safe for local/dev environments. Contains NO user credentials or secrets.
-- =============================================================================

insert into public.vocabulary (
  word,
  language,
  phonetic,
  part_of_speech,
  definitions,
  examples,
  synonyms,
  antonyms,
  source_provider
)
values
  (
    'ephemeral',
    'en',
    '/ɪˈfɛm.ər.əl/',
    'adjective',
    '["Lasting for a very short time; fleeting or transitory.", "Short-lived in cultural relevance or digital attention."]'::jsonb,
    '["Fashion trends are often ephemeral, disappearing as quickly as they arrive."]'::jsonb,
    '["fleeting", "transient", "momentary", "brief"]'::jsonb,
    '["enduring", "permanent"]'::jsonb,
    'seed'
  ),
  (
    'pragmatic',
    'en',
    '/præɡˈmæt.ɪk/',
    'adjective',
    '["Dealing with things sensibly and realistically in a way based on practical rather than theoretical considerations."]'::jsonb,
    '["The team adopted a pragmatic roadmap focused on shipping the core workflow first."]'::jsonb,
    '["practical", "realistic", "sensible", "grounded"]'::jsonb,
    '["idealistic", "impractical"]'::jsonb,
    'seed'
  ),
  (
    'ubiquitous',
    'en',
    '/juːˈbɪk.wɪ.təs/',
    'adjective',
    '["Present, appearing, or found everywhere at the same time."]'::jsonb,
    '["Smartphones have become ubiquitous in everyday communication."]'::jsonb,
    '["omnipresent", "pervasive", "universal"]'::jsonb,
    '["rare", "scarce"]'::jsonb,
    'seed'
  ),
  (
    'serendipity',
    'en',
    '/ˌsɛr.ənˈdɪp.ɪ.ti/',
    'noun',
    '["The occurrence and development of events by chance in a happy or beneficial way."]'::jsonb,
    '["Finding that out-of-print dictionary in a small bookshop was pure serendipity."]'::jsonb,
    '["fortuity", "providence", "good fortune"]'::jsonb,
    '[]'::jsonb,
    'seed'
  ),
  (
    'laconic',
    'en',
    '/ləˈkɒn.ɪk/',
    'adjective',
    '["Using very few words; concise to the point of seeming understated."]'::jsonb,
    '["Her laconic reply conveyed complete confidence without unnecessary detail."]'::jsonb,
    '["concise", "terse", "succinct"]'::jsonb,
    '["verbose", "wordy"]'::jsonb,
    'seed'
  ),
  (
    'resilient',
    'en',
    '/rɪˈzɪl.jənt/',
    'adjective',
    '["Able to withstand or recover quickly from difficult conditions."]'::jsonb,
    '["Resilient learners treat forgotten words as part of building lasting recall."]'::jsonb,
    '["adaptable", "hardy", "buoyant"]'::jsonb,
    '[]'::jsonb,
    'seed'
  )
on conflict (normalized_word, language, part_of_speech) do nothing;
