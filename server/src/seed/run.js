/**
 * Seed the Noor database with core content:
 *   - 114 surah metadata
 *   - 25 prophets (+ stories + quizzes)
 *   - 99 names of Allah
 * The seed runs only when the surahs table is empty.
 * Admin accounts are created only when ADMIN_PASSWORD is set.
 * Run: npm run seed
 */
import 'dotenv/config';
import { db, migrate, transaction } from '../db.js';
import { surahs } from './surahs.js';
import { prophets } from './prophets.js';
import { names } from './names.js';
import { duas } from './duas.js';
import { seerahEvents } from './seerah.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

migrate();

// WHY: Both startup and the npm seed command use this guard. If surahs
// already exist, return without inserting or replacing any content.
export function seedIfNeeded() {
  const surahCount = db.prepare('SELECT COUNT(*) AS count FROM surahs').get().count;
  if (surahCount > 0) {
    console.log(`Surahs already present (${surahCount}); skipping seed.`);
    return;
  }

  // --- Surahs ----------------------------------------------------------------
  const insSurah = db.prepare(`
    INSERT OR REPLACE INTO surahs
      (id, number, arabic, name, english_name, english_translation, verses, juz, revealed)
    VALUES (@id, @number, @arabic, @name, @english_name, @english_translation, @verses, @juz, @revealed)
  `);
  const txSurah = transaction(() => {
    surahs.forEach((s) =>
      insSurah.run({
        id: s.number,
        number: s.number,
        arabic: s.arabic,
        name: s.name,
        english_name: s.english_name,
        english_translation: '', // populated from alquran.cloud at request time
        verses: s.verses,
        juz: s.juz,
        revealed: s.revealed,
      })
    );
  });
  txSurah();
  console.log(`Seeded ${db.prepare('SELECT COUNT(*) c FROM surahs').get().c} surahs`);

  // --- Prophets --------------------------------------------------------------
  const insProphet = db.prepare(`
    INSERT OR REPLACE INTO prophets
      (id, name_arabic, name_english, story_panel_1, story_panel_2, story_panel_3,
       summary, lesson, emoji, quiz_q1, quiz_a1, quiz_q2, quiz_a2, quiz_q3, quiz_a3)
    VALUES (@id, @name_arabic, @name_english, @story_panel_1, @story_panel_2, @story_panel_3,
       @summary, @lesson, @emoji, NULL, NULL, NULL, NULL, NULL, NULL)
  `);
  const txProphet = transaction(() => {
    prophets.forEach((p, i) =>
      insProphet.run({
        id: i + 1,
        name_arabic: p.name_arabic,
        name_english: p.name_english,
        story_panel_1: p.story_panel_1,
        story_panel_2: p.story_panel_2,
        story_panel_3: p.story_panel_3,
        summary: p.summary,
        lesson: p.lesson,
        emoji: p.emoji,
      })
    );
  });
  txProphet();
  console.log(`Seeded ${db.prepare('SELECT COUNT(*) c FROM prophets').get().c} prophets`);

  // --- 99 Names ---------------------------------------------------------------
  const GROUP_NAMES = {
    1: 'Mercy & Compassion', 2: 'Power & Majesty', 3: 'Knowledge & Wisdom',
    4: 'Forgiveness & Gratitude', 5: 'Greatness & Glory', 6: 'Life & Existence',
    7: 'Unity & Eternity', 8: 'Justice & Truth', 9: 'Patience & Guidance',
  };
  const insName = db.prepare(`
    INSERT OR REPLACE INTO names_of_allah (id, number, arabic, transliteration, english_meaning, group_number)
    VALUES (@id, @number, @arabic, @transliteration, @english_meaning, @group_number)
  `);
  const txNames = transaction(() => {
    names.forEach((n) =>
      insName.run({
        id: n.number,
        number: n.number,
        arabic: n.arabic,
        transliteration: n.transliteration,
        english_meaning: n.english_meaning,
        group_number: Math.min(9, Math.ceil(n.number / 11)),
      })
    );
  });
  txNames();
  console.log(`Seeded ${db.prepare('SELECT COUNT(*) c FROM names_of_allah').get().c} names of Allah`);

  // --- Du'ā of the Day --------------------------------------------------------
  const insDua = db.prepare(`
    INSERT OR REPLACE INTO duas (id, title, arabic, transliteration, meaning, source)
    VALUES (@id, @title, @arabic, @transliteration, @meaning, @source)
  `);
  const txDuas = transaction(() => {
    duas.forEach((d, i) => insDua.run({ id: i + 1, ...d }));
  });
  txDuas();
  console.log(`Seeded ${db.prepare('SELECT COUNT(*) c FROM duas').get().c} duas`);

  // --- Seerah Timeline ---------------------------------------------------------
  const insEvent = db.prepare(`
    INSERT OR REPLACE INTO seerah_events
      (id, year_ce, year_hijri, era, title, location, short_desc, full_story,
       surah_connection, node_type, unlock_required, emoji)
    VALUES (@id, @year_ce, @year_hijri, @era, @title, @location, @short_desc, @full_story,
       @surah_connection, @node_type, @unlock_required, @emoji)
  `);
  const txEvents = transaction(() => {
    seerahEvents.forEach((e, i) => insEvent.run({ id: i + 1, ...e }));
  });
  txEvents();
  console.log(`Seeded ${db.prepare('SELECT COUNT(*) c FROM seerah_events').get().c} seerah events`);

  // --- Admin accounts ---------------------------------------------------------
  // WHY: Never use a built-in password. If ADMIN_PASSWORD is unset or empty,
  // skip admin creation but allow the content seed to finish.
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    console.log('Skipping admin account creation: ADMIN_PASSWORD is not set.');
  } else {
    const adminNames = (process.env.ADMIN_USERNAMES || 'admin').split(',');
    for (const uname of adminNames.map((s) => s.trim()).filter(Boolean)) {
      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(uname);
      if (!existing) {
        // WHY: Hash the environment-provided password and never log it.
        const hash = bcrypt.hashSync(adminPassword, 10);
        db.prepare(
          `INSERT INTO users (username, email, password_hash, role, theme_preference)
           VALUES (?, ?, ?, 'admin', 'system')`
        ).run(uname, `${uname}@noor.local`, hash);
        console.log(`Created admin account "${uname}" using ADMIN_PASSWORD.`);
      }
    }
  }

  console.log('Seed complete.');
}

// WHY: The command-line script owns and closes its connection. When imported
// by the server, leave the shared database connection open for Express.
const isMain = process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  seedIfNeeded();
  db.close();
}
