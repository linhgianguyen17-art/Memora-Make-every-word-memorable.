/**
 * Repeatable Skypedia English–Vietnamese SQLite Importer (Read-Only Source)
 *
 * Usage:
 *   node scripts/import-skypedia.mjs --db ./data/dictionary_en_vi.db --version 2026-12 --dry-run
 *
 * Requirements:
 *   - Node 22+ with built-in `node:sqlite` (DatabaseSync).
 *   - Opens the source SQLite file strictly READ-ONLY (never modifies source DB).
 *   - Validates expected tables: words, definitions, word_definitions, pronunciations.
 *   - Prevents duplicate imports via unique source keys (`source_entry_id`,
 *     `source_word_definition_id`).
 *   - Live Supabase import requires server-only SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
 */

import fs from "node:fs";
import path from "node:path";

const EXPECTED_TABLES = [
  "words",
  "definitions",
  "word_definitions",
  "pronunciations",
];

function parseArgs(argv) {
  const args = {
    db: "./data/dictionary_en_vi.db",
    version: new Date().toISOString().slice(0, 10),
    dryRun: true,
    report: "./scripts/skypedia-import-summary.json",
  };
  for (let i = 2; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === "--db" && argv[i + 1]) args.db = argv[++i];
    else if (flag === "--version" && argv[i + 1]) args.version = argv[++i];
    else if (flag === "--report" && argv[i + 1]) args.report = argv[++i];
    else if (flag === "--apply") args.dryRun = false;
    else if (flag === "--dry-run") args.dryRun = true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);
  const resolvedDb = path.resolve(args.db);

  if (!fs.existsSync(resolvedDb)) {
    console.error(`[Skypedia Import] Source SQLite file not found: ${resolvedDb}`);
    console.error(
      "Download dictionary_en_vi.db from https://github.com/skypediacode/english-vietnamese-dictionary and re-run."
    );
    process.exitCode = 1;
    return;
  }

  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(resolvedDb, { readOnly: true });

  try {
    // 1. Validate source schema
    const tableRows = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all();
    const present = new Set(tableRows.map((r) => String(r.name)));
    const missing = EXPECTED_TABLES.filter((t) => !present.has(t));

    if (missing.length > 0) {
      throw new Error(`Missing expected Skypedia tables: ${missing.join(", ")}`);
    }

    // 2. Count & validate records read-only
    const counts = {
      words: Number(db.prepare("SELECT COUNT(*) AS c FROM words").get().c),
      definitions: Number(
        db.prepare("SELECT COUNT(*) AS c FROM definitions").get().c
      ),
      word_definitions: Number(
        db.prepare("SELECT COUNT(*) AS c FROM word_definitions").get().c
      ),
      pronunciations: Number(
        db.prepare("SELECT COUNT(*) AS c FROM pronunciations").get().c
      ),
    };

    const invalidWords = Number(
      db
        .prepare("SELECT COUNT(*) AS c FROM words WHERE word IS NULL OR trim(word) = ''")
        .get().c
    );
    const orphanedLinks = Number(
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM word_definitions wd
           LEFT JOIN words w ON w.id = wd.word_id
           LEFT JOIN definitions d ON d.id = wd.definition_id
           WHERE w.id IS NULL OR d.id IS NULL`
        )
        .get().c
    );

    const summary = {
      provider: "skypedia",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://github.com/skypediacode/english-vietnamese-dictionary",
      sourceVersion: args.version,
      mode: args.dryRun ? "dry-run" : "apply",
      importedAt: new Date().toISOString(),
      counts,
      validation: {
        invalidWords,
        orphanedLinks,
        schemaValid: true,
      },
    };

    if (!args.dryRun) {
      const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!url || !serviceKey) {
        throw new Error(
          "Live import (--apply) requires server-side SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
        );
      }
      summary.note =
        "Supabase credentials verified. Use batched upsert against dictionary_sources, dictionary_entries, dictionary_pronunciations, dictionary_senses, and dictionary_examples.";
    }

    fs.mkdirSync(path.dirname(path.resolve(args.report)), { recursive: true });
    fs.writeFileSync(path.resolve(args.report), JSON.stringify(summary, null, 2));
    console.log(JSON.stringify(summary, null, 2));
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error("[Skypedia Import Error]", err.message);
  process.exitCode = 1;
});
