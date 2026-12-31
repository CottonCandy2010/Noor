/**
 * Noor database layer.
 *
 * Uses Node's BUILT-IN SQLite module (`node:sqlite`), available on Node 22.5+.
 * There is NO native compilation step, so it works on any recent Node version
 * (including the very newest, like v26) on any machine — no node-gyp, no
 * Python build tools required.
 *
 * To use a remote Postgres instead: replace this module's exports with a pg-based
 * Pool and keep the same table names/columns so the rest of the app is unchanged.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DB_PATH =
  process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'noor.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

/**
 * Run `fn()` inside a transaction. Drop-in replacement for the
 * better-sqlite3 `.transaction()` helper (which node:sqlite doesn't ship).
 */
export function transaction(fn) {
  return function (...args) {
    db.exec('BEGIN');
    try {
      const result = fn.apply(this, args);
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };
}

/** Create all tables (idempotent). */
export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      username        TEXT UNIQUE NOT NULL,
      email           TEXT UNIQUE NOT NULL,
      password_hash   TEXT NOT NULL,
      role            TEXT NOT NULL DEFAULT 'kid',            -- kid | parent | teacher | admin
      age             INTEGER,
      -- WHY: the sign-up wizard asks for an age *group* (kid/teen/adult), a
      -- learning goal, and whether location was allowed. These are saved on the
      -- profile so the app can personalise things later without asking again.
      age_group       TEXT,
      goal            TEXT,
      location_permission TEXT,
      city            TEXT,
      country         TEXT,
      latitude        REAL,
      longitude       REAL,
      total_xp        INTEGER NOT NULL DEFAULT 0,
      streak          INTEGER NOT NULL DEFAULT 0,
      last_activity   TEXT,                                   -- ISO date, for streak tracking
      hearts          INTEGER NOT NULL DEFAULT 5,
      theme_preference TEXT NOT NULL DEFAULT 'system',        -- light | dark | system
      accent          TEXT NOT NULL DEFAULT 'emerald',        -- emerald | pink | blue | purple | orange | red
      avatar          TEXT,                                   -- JSON avatar config {skin,outfit,accessory,...}
      streak_freeze   INTEGER NOT NULL DEFAULT 0,             -- number of freezes available
      freeze_used     TEXT,                                   -- date a freeze was last consumed
      last_daily      TEXT,                                   -- date the daily challenge reward was last claimed
      difficulty      TEXT NOT NULL DEFAULT 'auto',           -- auto-calibration state: easy|auto|hard
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Link a parent/teacher account to the kids they oversee.
    CREATE TABLE IF NOT EXISTS parent_links (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      child_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(parent_id, child_id)
    );

    -- The 114 surahs. Core metadata only; full verses are fetched from alquran.cloud.
    CREATE TABLE IF NOT EXISTS surahs (
      id             INTEGER PRIMARY KEY,                    -- 1..114 (matches Qur'an numbering)
      number         INTEGER NOT NULL UNIQUE,
      arabic         TEXT NOT NULL,
      name           TEXT NOT NULL,
      english_name   TEXT NOT NULL,
      english_translation TEXT NOT NULL,
      verses         INTEGER NOT NULL,
      juz            INTEGER NOT NULL,
      revealed       TEXT NOT NULL DEFAULT 'Meccan'          -- Meccan | Medinan
    );

    CREATE TABLE IF NOT EXISTS surah_progress (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      surah_id     INTEGER NOT NULL REFERENCES surahs(id) ON DELETE CASCADE,
      memorised    INTEGER NOT NULL DEFAULT 0,               -- 0=no 1=in-progress 2=memorised
      confidence   INTEGER NOT NULL DEFAULT 0,               -- 0=none 1=shaky 2=okay 3=confident
      attempts     INTEGER NOT NULL DEFAULT 0,
      correct      INTEGER NOT NULL DEFAULT 0,
      last_review  TEXT,                                     -- spaced-repetition last seen
      next_review  TEXT,                                     -- scheduled next appearance
      stamp_tier   TEXT,                                     -- bronze | silver | gold | null (passport)
      stage        INTEGER NOT NULL DEFAULT 0,               -- 0 unstarted, 1-5 memoriser stage
      best_accuracy REAL DEFAULT 0,                          -- best stage accuracy
      UNIQUE(user_id, surah_id)
    );

    -- The 25 prophets + story content.
    CREATE TABLE IF NOT EXISTS prophets (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      name_arabic    TEXT NOT NULL,
      name_english   TEXT NOT NULL,
      story_panel_1  TEXT,
      story_panel_2  TEXT,
      story_panel_3  TEXT,
      summary        TEXT,                                 -- detailed wrap-up shown at the end
      lesson         TEXT,                                 -- one-line moral takeaway
      emoji          TEXT,
      quiz_q1        TEXT, quiz_a1 TEXT,
      quiz_q2        TEXT, quiz_a2 TEXT,
      quiz_q3        TEXT, quiz_a3 TEXT
    );

    CREATE TABLE IF NOT EXISTS prophet_progress (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      prophet_id INTEGER NOT NULL REFERENCES prophets(id) ON DELETE CASCADE,
      completed  INTEGER NOT NULL DEFAULT 0,
      stars      INTEGER NOT NULL DEFAULT 0,                 -- 0..3
      UNIQUE(user_id, prophet_id)
    );

    -- The 99 Names of Allah.
    CREATE TABLE IF NOT EXISTS names_of_allah (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      number          INTEGER NOT NULL UNIQUE,               -- 1..99
      arabic          TEXT NOT NULL,
      transliteration TEXT NOT NULL,
      english_meaning TEXT NOT NULL,
      explanation     TEXT,
      group_number    INTEGER DEFAULT 1                      -- 1..9 thematic group
    );

    CREATE TABLE IF NOT EXISTS name_progress (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name_id    INTEGER NOT NULL REFERENCES names_of_allah(id) ON DELETE CASCADE,
      learned    INTEGER NOT NULL DEFAULT 0,
      UNIQUE(user_id, name_id)
    );

    -- Session cache for namaz times (per session object; see namaz route).
    CREATE TABLE IF NOT EXISTS namaz_cache (
      key       TEXT PRIMARY KEY,                            -- city|country|method|date
      payload   TEXT NOT NULL,
      cached_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Badges earned by a kid (boss battles, challenges, certificates, etc.).
    CREATE TABLE IF NOT EXISTS badges (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_key  TEXT NOT NULL,                              -- boss-5, daily-x, certificate-114, ramadan, ...
      label      TEXT NOT NULL,
      emoji      TEXT NOT NULL,
      earned_at  TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, badge_key)
    );

    -- Daily du'ā content (authenticated sources).
    CREATE TABLE IF NOT EXISTS duas (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      title         TEXT NOT NULL,
      arabic        TEXT NOT NULL,
      transliteration TEXT NOT NULL,
      meaning       TEXT NOT NULL,
      source        TEXT NOT NULL
    );

    -- A kid logging which du'ā they learned on which day.
    CREATE TABLE IF NOT EXISTS dua_progress (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      dua_id    INTEGER NOT NULL REFERENCES duas(id) ON DELETE CASCADE,
      learned_on TEXT NOT NULL DEFAULT (date('now')),
      UNIQUE(user_id, dua_id)
    );

    -- Mistakes journal (revision inbox).
    CREATE TABLE IF NOT EXISTS mistakes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind       TEXT NOT NULL,                              -- surah | challenge | boss | word
      ref        TEXT NOT NULL,                              -- e.g. "114:3" (surah:ayah) or word text
      question   TEXT,
      correct    TEXT,
      wrong      TEXT,
      made_on    TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed   INTEGER NOT NULL DEFAULT 0
    );

    -- Class groups for teachers.
    CREATE TABLE IF NOT EXISTS classes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name       TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS class_members (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id   INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      kid_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(class_id, kid_id)
    );

    -- Homework assigned by a teacher to a class or individual kid.
    CREATE TABLE IF NOT EXISTS homework (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      class_id    INTEGER REFERENCES classes(id) ON DELETE SET NULL,
      kid_id      INTEGER REFERENCES users(id) ON DELETE CASCADE,  -- for one-to-one
      title       TEXT NOT NULL,
      detail      TEXT,
      due_date    TEXT,
      status      TEXT NOT NULL DEFAULT 'open'               -- open | done
    );

    -- SM-2 spaced repetition for the 99 Names flashcards.
    CREATE TABLE IF NOT EXISTS name_review_schedule (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name_id          INTEGER NOT NULL REFERENCES names_of_allah(id) ON DELETE CASCADE,
      ease_factor      REAL NOT NULL DEFAULT 2.5,
      interval_days    INTEGER NOT NULL DEFAULT 0,
      next_review      TEXT,
      times_correct    INTEGER NOT NULL DEFAULT 0,
      times_wrong      INTEGER NOT NULL DEFAULT 0,
      last_seen        TEXT,
      UNIQUE(user_id, name_id)
    );

    -- XP events log — powers the weekly league tables (resets every Monday).
    CREATE TABLE IF NOT EXISTS xp_events (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      amount     INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Per-kid completion of homework (class-wide or individual).
    CREATE TABLE IF NOT EXISTS homework_kids (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      homework_id INTEGER NOT NULL REFERENCES homework(id) ON DELETE CASCADE,
      kid_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      done        INTEGER NOT NULL DEFAULT 0,
      done_at     TEXT,
      UNIQUE(homework_id, kid_id)
    );

    -- Seerah timeline events (verified content, never AI-generated).
    CREATE TABLE IF NOT EXISTS seerah_events (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      year_ce          INTEGER,
      year_hijri       TEXT,
      era              TEXT NOT NULL,          -- pre-prophethood | early-revelation | turning-point | hijra | final
      title            TEXT NOT NULL,
      location         TEXT,
      short_desc       TEXT NOT NULL,
      full_story       TEXT NOT NULL,
      surah_connection TEXT,                   -- e.g. "Al-'Alaq 96:1-5"
      node_type        TEXT NOT NULL DEFAULT 'green',  -- green (Makkah) | teal (Madinah) | gold (universal)
      unlock_required  INTEGER,                -- prophet story id that unlocks this event (or null)
      emoji            TEXT NOT NULL
    );

    -- Per-kid "read" marks on seerah events (awards XP).
    CREATE TABLE IF NOT EXISTS seerah_progress (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      event_id   INTEGER NOT NULL REFERENCES seerah_events(id) ON DELETE CASCADE,
      read_on    TEXT NOT NULL DEFAULT (date('now')),
      UNIQUE(user_id, event_id)
    );

    -- SM-2 spaced-repetition schedule per ayah (the Oxford algorithm).
    CREATE TABLE IF NOT EXISTS review_schedule (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      surah_id    INTEGER NOT NULL REFERENCES surahs(id) ON DELETE CASCADE,
      ayah_index  INTEGER NOT NULL,                         -- 0-based ayah number in surah
      interval_days REAL NOT NULL DEFAULT 0,                -- current interval
      ease_factor REAL NOT NULL DEFAULT 2.5,                -- SM-2 ease factor
      repetitions INTEGER NOT NULL DEFAULT 0,
      due_date    TEXT,                                     -- ISO date when next due
      last_quality INTEGER DEFAULT 0,
      UNIQUE(user_id, surah_id, ayah_index)
    );
  `);

  // Lightweight additive migrations for tables created before these columns existed.
  addColumnIfMissing('prophets', 'summary', 'TEXT');
  addColumnIfMissing('prophets', 'lesson', 'TEXT');
  addColumnIfMissing('users', 'avatar', 'TEXT');
  addColumnIfMissing('users', 'streak_freeze', 'INTEGER DEFAULT 0');
  addColumnIfMissing('users', 'freeze_used', 'TEXT');
  addColumnIfMissing('users', 'last_daily', 'TEXT');
  addColumnIfMissing('users', 'difficulty', 'TEXT DEFAULT \'auto\'');
  addColumnIfMissing('surah_progress', 'confidence', 'INTEGER DEFAULT 0');
  addColumnIfMissing('surah_progress', 'stamp_tier', 'TEXT');
  addColumnIfMissing('surah_progress', 'stage', 'INTEGER DEFAULT 0');
  addColumnIfMissing('surah_progress', 'best_accuracy', 'REAL DEFAULT 0');
  addColumnIfMissing('names_of_allah', 'explanation', 'TEXT');
  addColumnIfMissing('names_of_allah', 'group_number', 'INTEGER DEFAULT 1');
  addColumnIfMissing('users', 'accent', 'TEXT DEFAULT \'emerald\'');
  addColumnIfMissing('users', 'owned_items', 'TEXT DEFAULT \'[]\'');
  addColumnIfMissing('users', 'last_heart_loss', 'TEXT');
  addColumnIfMissing('users', 'powerups', 'TEXT DEFAULT \'[]\'');
  addColumnIfMissing('users', 'app_theme', 'TEXT DEFAULT \'theme_default\'');
  addColumnIfMissing('users', 'xp_multiplier_until', 'TEXT');
  addColumnIfMissing('users', 'weekend_aura', 'INTEGER DEFAULT 0');
  // WHY: existing databases from earlier versions don't have these columns,
  // so add them safely on startup instead of breaking on an old file.
  addColumnIfMissing('users', 'age_group', 'TEXT');
  addColumnIfMissing('users', 'goal', 'TEXT');
  addColumnIfMissing('users', 'location_permission', 'TEXT');
}

function addColumnIfMissing(table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
  }
}

export function close() {
  db.close();
}
