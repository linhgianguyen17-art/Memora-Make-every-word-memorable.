import type {
  CollectionItem,
  DailyReviewPoint,
  DictionaryEntry,
  RetentionPoint,
  VocabularyWord,
} from "@/types/memora";

/**
 * DEMO MOCK DATA ONLY — not persisted to a backend database.
 * Will be replaced by Supabase/PostgreSQL queries in Phase 2+.
 */

export const MOCK_DICTIONARY: DictionaryEntry[] = [
  {
    word: "ephemeral",
    phonetic: "/ɪˈfɛm.ər.əl/",
    partOfSpeech: "adjective",
    definitions: [
      "Lasting for a very short time; fleeting or transitory.",
      "Short-lived in cultural relevance or digital attention.",
    ],
    example:
      "Fashion trends are often ephemeral, disappearing as quickly as they arrive.",
    synonyms: ["fleeting", "transient", "momentary", "brief"],
    antonyms: ["enduring", "permanent"],
  },
  {
    word: "pragmatic",
    phonetic: "/præɡˈmæt.ɪk/",
    partOfSpeech: "adjective",
    definitions: [
      "Dealing with things sensibly and realistically in a way based on practical rather than theoretical considerations.",
    ],
    example:
      "The team adopted a pragmatic roadmap focused on shipping the core workflow first.",
    synonyms: ["practical", "realistic", "sensible", "grounded"],
    antonyms: ["idealistic", "impractical"],
  },
  {
    word: "ubiquitous",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    partOfSpeech: "adjective",
    definitions: [
      "Present, appearing, or found everywhere at the same time.",
    ],
    example:
      "Smartphones have become ubiquitous in everyday communication.",
    synonyms: ["omnipresent", "pervasive", "universal"],
    antonyms: ["rare", "scarce"],
  },
  {
    word: "serendipity",
    phonetic: "/ˌsɛr.ənˈdɪp.ɪ.ti/",
    partOfSpeech: "noun",
    definitions: [
      "The occurrence and development of events by chance in a happy or beneficial way.",
    ],
    example:
      "Finding that out-of-print dictionary in a small bookshop was pure serendipity.",
    synonyms: ["fortuity", "providence", "good fortune"],
  },
  {
    word: "laconic",
    phonetic: "/ləˈkɒn.ɪk/",
    partOfSpeech: "adjective",
    definitions: [
      "Using very few words; concise to the point of seeming understated.",
    ],
    example:
      "Her laconic reply conveyed complete confidence without unnecessary detail.",
    synonyms: ["concise", "terse", "succinct"],
    antonyms: ["verbose", "wordy"],
  },
  {
    word: "resilient",
    phonetic: "/rɪˈzɪl.jənt/",
    partOfSpeech: "adjective",
    definitions: [
      "Able to withstand or recover quickly from difficult conditions.",
    ],
    example:
      "Resilient learners treat forgotten words as part of building lasting recall.",
    synonyms: ["adaptable", "hardy", "buoyant"],
  },
];

export const INITIAL_COLLECTIONS: CollectionItem[] = [
  {
    id: "academic",
    name: "Academic Reading",
    description: "Vocabulary drawn from essays, journals, and exam prep.",
  },
  {
    id: "work",
    name: "Work & Strategy",
    description: "Clear, precise language for writing and product discussions.",
  },
  {
    id: "literature",
    name: "Literature",
    description: "Expressive words spotted while reading long-form fiction.",
  },
];

export const INITIAL_VOCABULARY: VocabularyWord[] = [
  {
    id: "w-1",
    word: "ephemeral",
    phonetic: "/ɪˈfɛm.ər.əl/",
    partOfSpeech: "adjective",
    meaning: "Lasting for a very short time; fleeting or transitory.",
    example:
      "Fashion trends are often ephemeral, disappearing as quickly as they arrive.",
    note: "Useful for IELTS writing essays on digital culture.",
    collectionId: "academic",
    tags: ["IELTS", "writing"],
    status: "learning",
    nextReview: "Today",
    isDue: true,
    sourceDomain: "theatlantic.com",
  },
  {
    id: "w-2",
    word: "ubiquitous",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    partOfSpeech: "adjective",
    meaning: "Present, appearing, or found everywhere at the same time.",
    example:
      "Wireless headphones have become ubiquitous on morning commutes.",
    note: "Pairs well with technology and modern society topics.",
    collectionId: "academic",
    tags: ["technology", "essay"],
    status: "review",
    nextReview: "Today",
    isDue: true,
    sourceDomain: "economist.com",
  },
  {
    id: "w-3",
    word: "pragmatic",
    phonetic: "/præɡˈmæt.ɪk/",
    partOfSpeech: "adjective",
    meaning: "Dealing with things sensibly based on practical considerations.",
    example:
      "She took a pragmatic approach to tightening the release scope.",
    note: "Great word for architecture and sprint planning reviews.",
    collectionId: "work",
    tags: ["speaking", "leadership"],
    status: "mastered",
    nextReview: "In 18d",
    isDue: false,
  },
  {
    id: "w-4",
    word: "serendipity",
    phonetic: "/ˌsɛr.ənˈdɪp.ɪ.ti/",
    partOfSpeech: "noun",
    meaning: "Finding valuable or agreeable things by chance.",
    example:
      "Finding that out-of-print dictionary in a bookshop was pure serendipity.",
    note: "Remember: serendipitous (adjective).",
    collectionId: "literature",
    tags: ["favorite", "noun"],
    status: "review",
    nextReview: "Tomorrow",
    isDue: false,
    sourceDomain: "newyorker.com",
  },
  {
    id: "w-5",
    word: "laconic",
    phonetic: "/ləˈkɒn.ɪk/",
    partOfSpeech: "adjective",
    meaning: "Using very few words; concise and understated.",
    example: "His laconic summary fit on a single index card.",
    note: "Contrast with verbose.",
    collectionId: "literature",
    tags: ["concise"],
    status: "new",
    nextReview: "Today",
    isDue: true,
  },
  {
    id: "w-6",
    word: "resilient",
    phonetic: "/rɪˈzɪl.jənt/",
    partOfSpeech: "adjective",
    meaning: "Able to withstand or recover quickly from difficult conditions.",
    example:
      "Resilient learners treat forgotten words as part of lasting recall.",
    note: "Strong verb pair: recover, adapt.",
    collectionId: "work",
    tags: ["mindset"],
    status: "mastered",
    nextReview: "In 24d",
    isDue: false,
  },
];

export const WEEKLY_REVIEWS: DailyReviewPoint[] = [
  { day: "Mon", count: 22 },
  { day: "Tue", count: 28 },
  { day: "Wed", count: 16 },
  { day: "Thu", count: 34 },
  { day: "Fri", count: 25 },
  { day: "Sat", count: 30 },
  { day: "Sun", count: 18 },
];

export const RETENTION_30D: RetentionPoint[] = [
  { label: "W1", rate: 84 },
  { label: "W2", rate: 86 },
  { label: "W3", rate: 85 },
  { label: "W4", rate: 89 },
  { label: "W5", rate: 90 },
  { label: "Now", rate: 92 },
];

export const RETENTION_7D: RetentionPoint[] = [
  { label: "Mon", rate: 88 },
  { label: "Tue", rate: 90 },
  { label: "Wed", rate: 87 },
  { label: "Thu", rate: 93 },
  { label: "Fri", rate: 91 },
  { label: "Sat", rate: 94 },
  { label: "Sun", rate: 92 },
];

export const HEATMAP_PATTERN: number[] = [
  0, 1, 2, 3, 2, 4, 1,
  2, 3, 1, 0, 2, 3, 4,
  1, 2, 3, 4, 3, 2, 1,
  2, 4, 3, 2, 1, 2, 3,
  0, 1, 2, 2, 3, 4, 2,
  3, 2, 4, 3, 1, 2, 3,
  1, 2, 3, 4, 4, 2, 1,
  2, 3, 2, 1, 3, 4, 2,
  3, 4, 2, 3, 2, 1, 2,
  1, 2, 4, 3, 3, 2, 4,
  2, 3, 4, 2, 1, 3, 3,
  4, 3, 2, 4, 3, 2, 3,
];
