import type {
  CollectionItem,
  DailyReviewPoint,
  DictionaryEntry,
  RetentionPoint,
  VocabularyWord,
} from "@/types/memora";

/**
 * ILLUSTRATIVE MOCK DATA ONLY — NOT persisted to a backend database.
 * These sample entries model the Skypedia English–Vietnamese structure for UI
 * development. They are NOT verbatim records copied from the Skypedia dataset.
 */

export const SKYPEDIA_SOURCE_META = {
  id: "skypedia" as const,
  name: "Skypedia English–Vietnamese Dictionary",
  shortName: "Skypedia",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  repositoryUrl: "https://github.com/skypediacode/english-vietnamese-dictionary",
  attributionSummary:
    "Initial dictionary data source for Memora. Upstream open-source data attributions are documented in the Skypedia repository.",
};

export const MOCK_DICTIONARY: DictionaryEntry[] = [
  {
    word: "ephemeral",
    slug: "ephemeral",
    pronunciation: {
      ipa: "/ɪˈfem.ər.əl/",
      uk: "/ɪˈfem.ər.əl/",
      us: "/ɪˈfem.ɚ.əl/",
      region: "UK / US",
    },
    wordForms: [
      { label: "adverb", form: "ephemerally" },
      { label: "noun", form: "ephemerality" },
    ],
    searchAliases: ["ephemerally", "ephemerality"],
    source: "skypedia",
    senses: [
      {
        id: "ephemeral-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "adjective",
        vietnameseMeaning: "phù du, chóng tàn, tồn tại trong thời gian rất ngắn",
        englishDefinition:
          "Existing or remaining effective for only a very brief period of time.",
        examples: [
          "Online attention spans are often ephemeral, shifting from one topic to another overnight.",
          "The morning mist over the valley was ephemeral.",
        ],
      },
      {
        id: "ephemeral-s2",
        order: 2,
        source: "skypedia",
        partOfSpeech: "noun",
        vietnameseMeaning: "sinh vật hoặc thực vật có vòng đời rất ngắn",
        examples: ["Desert ephemerals bloom soon after seasonal rainfall."],
        usageNote: "Often used in botanical or ecological contexts.",
      },
    ],
  },
  {
    word: "pragmatic",
    slug: "pragmatic",
    pronunciation: {
      ipa: "/præɡˈmæt.ɪk/",
      uk: "/præɡˈmæt.ɪk/",
      us: "/præɡˈmæt̬.ɪk/",
      region: "UK / US",
    },
    wordForms: [
      { label: "adverb", form: "pragmatically" },
      { label: "noun", form: "pragmatism" },
    ],
    searchAliases: ["pragmatically", "pragmatism", "pragmatist"],
    source: "skypedia",
    senses: [
      {
        id: "pragmatic-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "adjective",
        vietnameseMeaning: "thực tế, thực dụng theo hướng hợp lý",
        englishDefinition:
          "Solving problems in a sensible, practical way rather than strictly following theories.",
        examples: [
          "We need a pragmatic plan that fits this quarter's timeline.",
        ],
      },
      {
        id: "pragmatic-s2",
        order: 2,
        source: "skypedia",
        partOfSpeech: "adjective",
        vietnameseMeaning: "chú trọng hiệu quả và kết quả thực tiễn",
        examples: [
          "Her pragmatic leadership kept the release focused on user value.",
        ],
      },
    ],
  },
  {
    word: "run",
    slug: "run",
    pronunciation: {
      ipa: "/rʌn/",
      region: "General",
    },
    wordForms: [
      { label: "past simple", form: "ran" },
      { label: "past participle", form: "run" },
      { label: "present participle", form: "running" },
      { label: "3rd person singular", form: "runs" },
    ],
    searchAliases: ["ran", "running", "runs"],
    source: "skypedia",
    senses: [
      {
        id: "run-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "verb",
        vietnameseMeaning: "chạy",
        englishDefinition: "To move quickly on foot.",
        examples: ["She runs five kilometers every morning before work."],
      },
      {
        id: "run-s2",
        order: 2,
        source: "skypedia",
        partOfSpeech: "verb",
        vietnameseMeaning: "vận hành, điều hành, quản lý",
        englishDefinition: "To manage or operate a business or system.",
        examples: ["He runs a small independent bookshop downtown."],
      },
      {
        id: "run-s3",
        order: 3,
        source: "skypedia",
        partOfSpeech: "noun",
        vietnameseMeaning: "chuyến chạy bộ, quãng chạy",
        examples: ["I went for a short run along the river."],
      },
    ],
  },
  {
    word: "take into account",
    slug: "take-into-account",
    isPhrase: true,
    pronunciation: {
      ipa: "/teɪk ˈɪn.tuː əˈkaʊnt/",
      region: "UK / US",
    },
    wordForms: [
      { label: "past simple", form: "took into account" },
      { label: "present participle", form: "taking into account" },
    ],
    searchAliases: ["took into account", "taking into account", "takes into account"],
    source: "skypedia",
    senses: [
      {
        id: "tia-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "phrase",
        vietnameseMeaning: "cân nhắc đến, tính đến yếu tố nào đó",
        englishDefinition:
          "To consider a particular fact or condition when making a decision.",
        examples: [
          "The schedule takes into account both study time and rest days.",
        ],
      },
    ],
  },
  {
    word: "serendipity",
    slug: "serendipity",
    pronunciation: {
      ipa: "/ˌser.ənˈdɪp.ə.ti/",
      uk: "/ˌser.ənˈdɪp.ə.ti/",
      us: "/ˌser.ənˈdɪp.ə.t̬i/",
      region: "UK / US",
    },
    wordForms: [{ label: "adjective", form: "serendipitous" }],
    searchAliases: ["serendipitous", "serendipitously"],
    source: "skypedia",
    senses: [
      {
        id: "serendipity-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "noun",
        vietnameseMeaning: "sự tình cờ may mắn, duyên may bất ngờ",
        examples: ["Finding that quiet reading room was pure serendipity."],
      },
    ],
  },
  {
    word: "ubiquitous",
    slug: "ubiquitous",
    pronunciation: {
      ipa: "/juːˈbɪk.wɪ.təs/",
      uk: "/juːˈbɪk.wɪ.təs/",
      us: "/juːˈbɪk.wə.t̬əs/",
      region: "UK / US",
    },
    wordForms: [
      { label: "adverb", form: "ubiquitously" },
      { label: "noun", form: "ubiquity" },
    ],
    searchAliases: ["ubiquitously", "ubiquity"],
    source: "skypedia",
    senses: [
      {
        id: "ubiquitous-s1",
        order: 1,
        source: "skypedia",
        partOfSpeech: "adjective",
        vietnameseMeaning: "có mặt ở khắp nơi, phổ biến khắp chốn",
        examples: [
          "Mobile dictionaries have become ubiquitous among language learners.",
        ],
      },
    ],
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
    phonetic: "/ɪˈfem.ər.əl/",
    partOfSpeech: "adjective",
    meaning: "Existing or remaining effective for only a very brief period of time.",
    vietnameseMeaning: "phù du, chóng tàn, tồn tại trong thời gian rất ngắn",
    senseId: "ephemeral-s1",
    dictionarySource: "skypedia",
    example:
      "Online attention spans are often ephemeral, shifting from one topic to another overnight.",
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
    meaning: "Seeming to appear or exist everywhere at once.",
    vietnameseMeaning: "có mặt ở khắp nơi, phổ biến khắp chốn",
    senseId: "ubiquitous-s1",
    dictionarySource: "skypedia",
    example:
      "Mobile dictionaries have become ubiquitous among language learners.",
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
    meaning: "Solving problems in a sensible, practical way rather than strictly following theories.",
    vietnameseMeaning: "thực tế, thực dụng theo hướng hợp lý",
    senseId: "pragmatic-s1",
    dictionarySource: "skypedia",
    example: "We need a pragmatic plan that fits this quarter's timeline.",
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
    phonetic: "/ˌser.ənˈdɪp.ə.ti/",
    partOfSpeech: "noun",
    meaning: "The pleasant chance discovery of something useful or valuable.",
    vietnameseMeaning: "sự tình cờ may mắn, duyên may bất ngờ",
    senseId: "serendipity-s1",
    dictionarySource: "skypedia",
    example: "Finding that quiet reading room was pure serendipity.",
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
    word: "take into account",
    phonetic: "/teɪk ˈɪn.tuː əˈkaʊnt/",
    partOfSpeech: "phrase",
    meaning: "To consider a particular fact or condition when making a decision.",
    vietnameseMeaning: "cân nhắc đến, tính đến yếu tố nào đó",
    senseId: "tia-s1",
    dictionarySource: "skypedia",
    example: "The schedule takes into account both study time and rest days.",
    note: "High-frequency academic & business collocation.",
    collectionId: "work",
    tags: ["phrase", "B2"],
    status: "new",
    nextReview: "Today",
    isDue: true,
  },
  {
    id: "w-6",
    word: "run",
    phonetic: "/rʌn/",
    partOfSpeech: "verb",
    meaning: "To manage, organize, or operate a business or system.",
    vietnameseMeaning: "vận hành, điều hành, quản lý",
    senseId: "run-s2",
    dictionarySource: "skypedia",
    example: "He runs a small independent bookshop downtown.",
    note: "Different from physical sense 'chạy'.",
    collectionId: "work",
    tags: ["polysemy", "verb"],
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

/** Case-insensitive lookup by word, phrase, or inflected alias */
export function findDictionaryEntry(rawQuery: string): {
  entry: DictionaryEntry | null;
  matchedAlias: string | null;
} {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { entry: null, matchedAlias: null };

  const exact = MOCK_DICTIONARY.find(
    (item) => item.word.toLowerCase() === q || item.slug.toLowerCase() === q
  );
  if (exact) return { entry: exact, matchedAlias: null };

  const aliasMatch = MOCK_DICTIONARY.find((item) =>
    item.searchAliases?.some((a) => a.toLowerCase() === q)
  );
  if (aliasMatch) return { entry: aliasMatch, matchedAlias: q };

  return { entry: null, matchedAlias: null };
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i]![0] = i;
  for (let j = 0; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost
      );
    }
  }
  return dp[a.length]![b.length]!;
}

export function getSpellingSuggestions(rawQuery: string): DictionaryEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (q.length < 2) return [];
  return MOCK_DICTIONARY.map((entry) => ({
    entry,
    score: Math.min(
      editDistance(q, entry.word.toLowerCase()),
      entry.word.toLowerCase().includes(q) ? 1 : 99
    ),
  }))
    .filter((item) => item.score <= 3)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((item) => item.entry);
}

export function getSearchSuggestions(rawQuery: string): DictionaryEntry[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return MOCK_DICTIONARY.slice(0, 5);
  return MOCK_DICTIONARY.filter(
    (item) =>
      item.word.toLowerCase().includes(q) ||
      item.searchAliases?.some((a) => a.toLowerCase().includes(q))
  ).slice(0, 5);
}
