import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import {
  normalizeSkypediaPos,
  SKYPEDIA_METADATA,
  type DictionaryProvider,
  type DictionaryProviderMetadata,
  type ProviderPronunciation,
  type ProviderSense,
  type ProviderWordDetails,
  type ProviderWordSummary,
} from "./skypedia-provider";

const SKYPEDIA_COMMIT_SHA = "7134a5617ec58561de8dc3f71baaa79d3a5c50cb";

interface SqliteStatement {
  all(...params: unknown[]): Array<Record<string, unknown>>;
  get(...params: unknown[]): Record<string, unknown> | undefined;
}

interface SqliteDatabase {
  prepare(sql: string): SqliteStatement;
  close(): void;
}

interface NodeSqliteModule {
  DatabaseSync: new (
    filename: string,
    options?: { readOnly?: boolean }
  ) => SqliteDatabase;
}

let cachedDb: SqliteDatabase | null = null;
let cachedPath: string | null = null;

function resolveDbPath(customPath?: string): string {
  if (customPath) return path.resolve(customPath);
  if (process.env.SKYPEDIA_DB_PATH) {
    return path.resolve(process.env.SKYPEDIA_DB_PATH);
  }
  // Works whether cwd is repo root or apps/web
  const candidates = [
    path.resolve(process.cwd(), "data/skypedia/dictionary_en_vi.db"),
    path.resolve(process.cwd(), "../../data/skypedia/dictionary_en_vi.db"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0]!;
}

function openReadOnlyDb(dbPath: string): SqliteDatabase | null {
  if (!fs.existsSync(dbPath)) return null;
  if (cachedDb && cachedPath === dbPath) return cachedDb;

  // Dynamic require keeps bundlers from attempting to bundle built-in node:sqlite
  const runtimeRequire = createRequire(import.meta.url);
  const sqlite = runtimeRequire("node:sqlite") as NodeSqliteModule;
  cachedDb = new sqlite.DatabaseSync(dbPath, { readOnly: true });
  cachedPath = dbPath;
  return cachedDb;
}

export interface SkypediaExtendedDetails extends ProviderWordDetails {
  relatedPhrases: string[];
  sourceCommit: string;
}

export interface SkypediaTableCounts {
  words: number;
  definitions: number;
  word_definitions: number;
  pronunciations: number;
}

/**
 * Read-only SQLite 3 adapter for the official Skypedia dataset.
 * Uses strictly parameterized SQL and never mutates the source database.
 */
export class SkypediaSqliteProvider implements DictionaryProvider {
  private readonly dbPath: string;

  constructor(customDbPath?: string) {
    this.dbPath = resolveDbPath(customDbPath);
  }

  isAvailable(): boolean {
    return fs.existsSync(this.dbPath);
  }

  getDbPath(): string {
    return this.dbPath;
  }

  getProviderMetadata(): DictionaryProviderMetadata & {
    sourceCommit: string;
    available: boolean;
  } {
    return {
      ...SKYPEDIA_METADATA,
      sourceCommit: SKYPEDIA_COMMIT_SHA,
      available: this.isAvailable(),
    };
  }

  getTableCounts(): SkypediaTableCounts | null {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return null;
    return {
      words: Number(db.prepare("SELECT COUNT(*) AS c FROM words").get()?.c ?? 0),
      definitions: Number(
        db.prepare("SELECT COUNT(*) AS c FROM definitions").get()?.c ?? 0
      ),
      word_definitions: Number(
        db.prepare("SELECT COUNT(*) AS c FROM word_definitions").get()?.c ?? 0
      ),
      pronunciations: Number(
        db.prepare("SELECT COUNT(*) AS c FROM pronunciations").get()?.c ?? 0
      ),
    };
  }

  async searchWord(query: string, limit = 20): Promise<ProviderWordSummary[]> {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return [];

    const clean = query.trim().toLowerCase();
    if (!clean) return [];

    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    // Exact match first, then case-insensitive prefix match
    const rows = db
      .prepare(
        `SELECT id, word, lang_code
         FROM words
         WHERE lower(word) LIKE ?
         ORDER BY CASE WHEN lower(word) = ? THEN 0 ELSE 1 END, length(word) ASC, word ASC
         LIMIT ?`
      )
      .all(`${clean}%`, clean, safeLimit);

    return rows.map((row) => ({
      id: String(row.id),
      headword: String(row.word),
      languageCode: String(row.lang_code ?? "en"),
      lemma: null,
      sourceEntryId: String(row.id),
    }));
  }

  async getPronunciation(
    dictionaryEntryId: string
  ): Promise<ProviderPronunciation[]> {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return [];

    const wordId = Number(dictionaryEntryId);
    if (!Number.isInteger(wordId)) return [];

    const rows = db
      .prepare(
        `SELECT id, ipa, region
         FROM pronunciations
         WHERE word_id = ?
         ORDER BY COALESCE(region, ''), id ASC`
      )
      .all(wordId);

    return rows.map((row) => ({
      id: String(row.id),
      ipa: String(row.ipa),
      region: row.region ? String(row.region) : null,
    }));
  }

  async getRelatedPhrases(headword: string, limit = 8): Promise<string[]> {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return [];

    const clean = headword.trim().toLowerCase();
    if (!clean) return [];

    const safeLimit = Math.max(1, Math.min(20, Math.floor(limit)));
    const rows = db
      .prepare(
        `SELECT word
         FROM words
         WHERE lower(word) LIKE ?
         ORDER BY length(word) ASC, word ASC
         LIMIT ?`
      )
      .all(`${clean} %`, safeLimit);

    return rows.map((r) => String(r.word));
  }

  async getSpellingSuggestions(word: string, limit = 5): Promise<string[]> {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return [];

    const clean = word.trim().toLowerCase();
    if (clean.length < 2) return [];

    const prefixLen = Math.max(2, Math.min(4, clean.length - 1));
    const prefix = clean.slice(0, prefixLen);
    const safeLimit = Math.max(1, Math.min(10, Math.floor(limit)));

    const rows = db
      .prepare(
        `SELECT word
         FROM words
         WHERE lower(word) LIKE ?
           AND abs(length(word) - ?) <= 3
         ORDER BY abs(length(word) - ?), word ASC
         LIMIT ?`
      )
      .all(`${prefix}%`, clean.length, clean.length, safeLimit);

    return rows.map((r) => String(r.word));
  }

  async getWordDetails(
    wordOrId: string
  ): Promise<SkypediaExtendedDetails | null> {
    const db = openReadOnlyDb(this.dbPath);
    if (!db) return null;

    const clean = wordOrId.trim();
    if (!clean) return null;

    const isNumericId = /^\d+$/.test(clean);
    const wordRow = isNumericId
      ? db
          .prepare("SELECT id, word, lang_code FROM words WHERE id = ? LIMIT 1")
          .get(Number(clean))
      : db
          .prepare(
            "SELECT id, word, lang_code FROM words WHERE lower(word) = ? LIMIT 1"
          )
          .get(clean.toLowerCase());

    if (!wordRow) return null;

    const wordId = Number(wordRow.id);
    const headword = String(wordRow.word);

    const [pronunciations, relatedPhrases] = await Promise.all([
      this.getPronunciation(String(wordId)),
      this.getRelatedPhrases(headword, 8),
    ]);

    const senseRows = db
      .prepare(
        `SELECT
           wd.id AS wd_id,
           d.definition,
           d.pos,
           d.sub_pos,
           wd.example
         FROM word_definitions wd
         JOIN definitions d ON d.id = wd.definition_id
         WHERE wd.word_id = ?
         ORDER BY wd.id ASC`
      )
      .all(wordId);

    const senses: ProviderSense[] = senseRows.map((row, index) => ({
      id: String(row.wd_id),
      meaning: String(row.definition ?? ""),
      partOfSpeech: normalizeSkypediaPos(
        row.pos ? String(row.pos) : null
      ),
      subPartOfSpeech: row.sub_pos ? String(row.sub_pos) : null,
      senseOrder: index + 1,
      examples:
        row.example && String(row.example).trim().length > 0
          ? [
              {
                id: `${row.wd_id}-ex`,
                sentence: String(row.example).trim(),
                languageCode: "en",
              },
            ]
          : [],
    }));

    return {
      id: String(wordId),
      headword,
      languageCode: String(wordRow.lang_code ?? "en"),
      lemma: null,
      sourceEntryId: String(wordId),
      pronunciations,
      senses,
      relatedPhrases,
      sourceCommit: SKYPEDIA_COMMIT_SHA,
      metadata: this.getProviderMetadata(),
    };
  }
}
